import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import fs from "fs";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { sendContactEmail } from "./contact-email";

export const prisma = new PrismaClient();
export const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "2mb" }));

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use("/uploads", express.static(uploadDir));

const upload = multer({ storage: multer.diskStorage({
  destination: (_req,_file,cb)=>cb(null,uploadDir),
  filename: (_req,file,cb)=>cb(null,`${Date.now()}-${file.originalname.replace(/[^a-z0-9.-]/gi,"_")}`)
}), limits:{fileSize:5*1024*1024} });

const ok=(data:any)=>({success:true,data});
const serializeProduct=(p:any)=>({...p,price:Number(p.price)});

app.get("/api/health",(_req,res)=>res.json(ok({status:"ok"})));

app.get("/api/hero-images",async(_req,res,next)=>{
 try{const images=await prisma.heroImage.findMany({where:{isActive:true},orderBy:{sortOrder:"asc"}});res.json(ok(images));}catch(e){next(e);}
});

app.get("/api/products",async(req,res,next)=>{
 try{const category=typeof req.query.category==="string"?req.query.category:undefined;const search=typeof req.query.search==="string"?req.query.search:undefined;const products=await prisma.product.findMany({where:{isActive:true,...(category?{category}:{}),...(search?{name:{contains:search,mode:"insensitive"}}:{})},orderBy:{createdAt:"desc"}});res.json(ok(products.map(serializeProduct)));}catch(e){next(e);}
});

app.get("/api/products/slug/:slug",async(req,res,next)=>{
 try{const product=await prisma.product.findUnique({where:{slug:req.params.slug,isActive:true} as any});if(!product)return res.status(404).json({success:false,message:"Product not found"});res.json(ok(serializeProduct(product)));}catch(e){next(e);}
});

const contactSchema=z.object({name:z.string().min(2),phone:z.string().min(6),email:z.string().email().optional().or(z.literal("")),message:z.string().min(3)});
app.post("/api/contact",async(req,res,next)=>{
 try{
  const body=contactSchema.parse(req.body);
  await prisma.contactMessage.create({data:{...body,email:body.email||null}});
  try{
   await sendContactEmail(body);
  }catch(emailError){
   console.error("Contact email delivery failed:",emailError instanceof Error?emailError.message:emailError);
   return res.status(502).json({success:false,message:"Your message was saved, but the email notification could not be sent. Please contact us directly."});
  }
  res.status(201).json(ok({message:"Message received"}));
 }catch(e){next(e);}
});

const repairSchema=z.object({name:z.string().min(2),phone:z.string().min(6),email:z.string().email().optional().or(z.literal("")),speakerModel:z.string().min(2),problem:z.string().min(3),message:z.string().optional()});
app.post("/api/repairs",async(req,res,next)=>{
 try{const body=repairSchema.parse(req.body);await prisma.repairRequest.create({data:{...body,email:body.email||null}});res.status(201).json(ok({message:"Repair request received"}));}catch(e){next(e);}
});

app.post("/api/auth/login",async(req,res,next)=>{
 try{const parsed=z.object({email:z.string().email(),password:z.string().min(6)}).parse(req.body);const admin=await prisma.admin.findUnique({where:{email:parsed.email}});if(!admin||!(await bcrypt.compare(parsed.password,admin.password)))return res.status(401).json({success:false,message:"Invalid email or password"});const secret=process.env.JWT_SECRET;if(!secret)return res.status(500).json({success:false,message:"Server authentication is not configured"});const token=jwt.sign({sub:admin.id,email:admin.email,role:admin.role},secret,{expiresIn:"8h"});res.json(ok({token,admin:{id:admin.id,email:admin.email,name:admin.name,role:admin.role}}));}catch(e){next(e);}
});

function requireAdmin(req:express.Request,res:express.Response,next:express.NextFunction){
 const header=req.headers.authorization; const token=header?.startsWith("Bearer ")&&header.slice(7);const secret=process.env.JWT_SECRET;
 if(!token||!secret)return res.status(401).json({success:false,message:"Authentication required"});
 try{(req as any).admin=jwt.verify(token,secret);next();}catch{return res.status(401).json({success:false,message:"Invalid or expired session"});}
}

app.get("/api/auth/me",requireAdmin,async(req,res,next)=>{
 try{const id=(req as any).admin.sub;const admin=await prisma.admin.findUnique({where:{id},select:{id:true,email:true,name:true,role:true}});res.json(ok(admin));}catch(e){next(e);}
});

app.post("/api/auth/logout",(_req,res)=>res.json(ok({loggedOut:true})));

app.put("/api/admin/settings/password",requireAdmin,async(req,res,next)=>{
 try{
  const body=z.object({
   currentPassword:z.string().min(1),
   newPassword:z.string().min(8),
  }).parse(req.body);
  const adminId=(req as any).admin.sub;
  const admin=await prisma.admin.findUnique({where:{id:adminId}});
  if(!admin)return res.status(404).json({success:false,message:"Admin account not found"});
  if(!(await bcrypt.compare(body.currentPassword,admin.password))){
   return res.status(400).json({success:false,message:"Current password is incorrect"});
  }
  if(await bcrypt.compare(body.newPassword,admin.password)){
   return res.status(400).json({success:false,message:"New password must be different from the current password"});
  }
  await prisma.admin.update({
   where:{id:admin.id},
   data:{password:await bcrypt.hash(body.newPassword,12)},
  });
  res.json(ok({message:"Password updated"}));
 }catch(e){next(e);}
});

app.get("/api/admin/dashboard",requireAdmin,async(_req,res,next)=>{
 try{const [products,activeProducts,heroes,pendingOrders,repairs,messages]=await Promise.all([prisma.product.count(),prisma.product.count({where:{isActive:true}}),prisma.heroImage.count(),prisma.order.count({where:{status:"PENDING"}}),prisma.repairRequest.count({where:{status:"NEW"}}),prisma.contactMessage.count()]);res.json(ok({products,activeProducts,heroes,pendingOrders,repairs,messages}));}catch(e){next(e);}
});

app.get("/api/admin/products",requireAdmin,async(_req,res,next)=>{
 try{const products=await prisma.product.findMany({orderBy:{createdAt:"desc"}});res.json(ok(products.map(serializeProduct)));}catch(e){next(e);}
});

async function uniqueProductSlug(name:string){
 const base=name.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"product";
 let slug=base;
 let suffix=2;
 while(await prisma.product.findUnique({where:{slug}}))slug=`${base}-${suffix++}`;
 return slug;
}

app.post("/api/admin/hero-images",requireAdmin,upload.single("image"),async(req,res,next)=>{
 try{if(!req.file)return res.status(400).json({success:false,message:"Image is required"});const body=z.object({altText:z.string().optional(),sortOrder:z.coerce.number().optional(),isActive:z.enum(["true","false"]).optional()}).parse(req.body);const image=await prisma.heroImage.create({data:{url:`${process.env.BACKEND_URL||`http://localhost:${process.env.PORT||5000}`}/uploads/${req.file.filename}`,altText:body.altText||"",sortOrder:body.sortOrder||0,isActive:body.isActive!== "false"}});res.status(201).json(ok(image));}catch(e){next(e);}
});

app.put("/api/admin/hero-images/:id",requireAdmin,async(req,res,next)=>{
 const imageId=req.params.id;
 if(typeof imageId!=="string")return res.status(400).json({success:false,message:"Invalid image ID"});
 try{const body=z.object({altText:z.string().optional(),sortOrder:z.number().optional(),isActive:z.boolean().optional()}).parse(req.body);const image=await prisma.heroImage.update({where:{id:imageId},data:body});res.json(ok(image));}catch(e){next(e);}
});

app.delete("/api/admin/hero-images/:id",requireAdmin,async(req,res,next)=>{
 const imageId=req.params.id;
 if(typeof imageId!=="string")return res.status(400).json({success:false,message:"Invalid image ID"});
 try{await prisma.heroImage.delete({where:{id:imageId}});res.json(ok({deleted:true}));}catch(e){next(e);}
});

app.post("/api/admin/products",requireAdmin,upload.single("image"),async(req,res,next)=>{
 try{const body=z.object({name:z.string().min(2),description:z.string().optional(),shortDescription:z.string().min(3),price:z.coerce.number().positive(),currency:z.string().default("LKR"),stock:z.coerce.number().int().nonnegative().default(0),isActive:z.enum(["true","false"]).optional()}).parse(req.body);const image=req.file?`${process.env.BACKEND_URL||`http://localhost:${process.env.PORT||5000}`}/uploads/${req.file.filename}`:"";const product=await prisma.product.create({data:{name:body.name,slug:await uniqueProductSlug(body.name),description:body.description||body.shortDescription,shortDescription:body.shortDescription,price:body.price,currency:body.currency,category:"General",specifications:{},stock:body.stock,image,isActive:body.isActive!== "false"}});res.status(201).json(ok(serializeProduct(product)));}catch(e){next(e);}
});

app.delete("/api/admin/products/:id",requireAdmin,async(req,res,next)=>{
 const productId=req.params.id;
 if(typeof productId!=="string")return res.status(400).json({success:false,message:"Invalid product ID"});
 try{
  const result=await prisma.$transaction(async(tx)=>{
   const product=await tx.product.findUnique({where:{id:productId},select:{id:true}});
   if(!product)return null;
   const orderItemCount=await tx.orderItem.count({where:{productId:product.id}});
   if(orderItemCount>0){
    await tx.product.update({where:{id:product.id},data:{isActive:false}});
    return {deleted:false,deactivated:true};
   }
   await tx.product.delete({where:{id:product.id}});
   return {deleted:true,deactivated:false};
  });
  if(!result)return res.status(404).json({success:false,message:"Product not found"});
  res.json(ok(result));
 }catch(e){next(e);}
});

app.put("/api/admin/products/:id",requireAdmin,upload.single("image"),async(req,res,next)=>{
 const productId=req.params.id;
 if(typeof productId!=="string")return res.status(400).json({success:false,message:"Invalid product ID"});
 try{const body=z.object({name:z.string().optional(),slug:z.string().optional(),description:z.string().optional(),shortDescription:z.string().optional(),price:z.coerce.number().positive().optional(),currency:z.string().optional(),category:z.string().optional(),specifications:z.string().optional(),stock:z.coerce.number().int().nonnegative().optional(),isActive:z.enum(["true","false"]).optional()}).parse(req.body);const data:any={...body};if(body.isActive)data.isActive=body.isActive==="true";if(body.specifications)data.specifications=JSON.parse(body.specifications);if(req.file)data.image=`${process.env.BACKEND_URL||`http://localhost:${process.env.PORT||5000}`}/uploads/${req.file.filename}`;const product=await prisma.product.update({where:{id:productId},data});res.json(ok(serializeProduct(product)));}catch(e){next(e);}
});

app.get("/api/admin/orders",requireAdmin,async(_req,res,next)=>{try{res.json(ok(await prisma.order.findMany({include:{items:true},orderBy:{createdAt:"desc"}})));}catch(e){next(e);}});
app.get("/api/admin/repairs",requireAdmin,async(_req,res,next)=>{try{res.json(ok(await prisma.repairRequest.findMany({orderBy:{createdAt:"desc"}})));}catch(e){next(e);}});
app.get("/api/admin/messages",requireAdmin,async(_req,res,next)=>{try{res.json(ok(await prisma.contactMessage.findMany({orderBy:{createdAt:"desc"}})));}catch(e){next(e);}});

app.use((err:any,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{
 if(err instanceof z.ZodError)return res.status(400).json({success:false,message:"Validation failed",errors:err.flatten()});
 console.error(err);
 res.status(500).json({success:false,message:"Something went wrong"});
});
