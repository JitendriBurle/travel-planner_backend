console.log("Starting test...");
import express from "express";
const app = express();
console.log("Express loaded");
import dotenv from "dotenv";
dotenv.config();
console.log("PORT:", process.env.PORT);
console.log("Test success");
process.exit(0);
