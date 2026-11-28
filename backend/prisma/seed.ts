import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma=new PrismaClient();
async function main(){
 const email=process.env.ADMIN_EMAIL||"admin@example.com";
 const password=process.env.ADMIN_PASSWORD||"change-this-password";
 await prisma.admin.upsert({where:{email},update:{},create:{email,password:await bcrypt.hash(password,12),name:"Administrator"}});
 await prisma.heroImage.deleteMany();
 await prisma.heroImage.createMany({data:[
  {url:"https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=90",altText:"Large black speaker driver",sortOrder:1,isActive:true},
  {url:"https://images.unsplash.com/photo-1585298723682-7115561c51b7?auto=format&fit=crop&w=900&q=90",altText:"Premium speaker component",sortOrder:2,isActive:true}
 ]});
 await prisma.product.deleteMany();
 await prisma.product.createMany({data:[
  {name:"Speaker Cone",slug:"speaker-cone",description:"Replacement speaker cone for full-range and woofer cabinets.",shortDescription:"All Sizes",price:64,currency:"LKR",category:"Cones",stock:25,image:"https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=500&q=85",additionalImages:[],specifications:{sizes:"Various"}},
  {name:"Voice Coil",slug:"voice-coil",description:"Precision wound replacement voice coil for compatible driver assemblies.",shortDescription:"32.3mm to 152mm",price:38,currency:"LKR",category:"Voice Coils",stock:40,image:"https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=500&q=85",additionalImages:[],specifications:{diameter:"32.3mm to 152mm"}},
  {name:"Spider",slug:"spider",description:"Replacement suspension spider for secure cone centering.",shortDescription:"All Sizes",price:24,currency:"LKR",category:"Suspension",stock:18,image:"https://images.unsplash.com/photo-1585298723682-7115561c51b7?auto=format&fit=crop&w=500&q=85",additionalImages:[],specifications:{sizes:"Various"}}
 ]});
}
main().finally(()=>prisma.$disconnect());
