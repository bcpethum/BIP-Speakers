import { app } from "./app";
const port=Number(process.env.PORT||5000);
app.listen(port,()=>console.log(`BIP Speakers API listening on http://localhost:${port}`));
