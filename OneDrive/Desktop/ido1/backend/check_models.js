const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const apiKey = "AIzaSyCRZqB6CPGoEtVxJLRUYOnSiESCWPveI0Y"; 

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
  try {
    console.log("Fetching available models...");

    console.log("------------------------------------------------");
    console.log("Please wait, contacting Google Servers...");
   
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();

    if (data.models) {
      console.log("✅ Success! Here are your available models:");
      data.models.forEach(model => {

        if (model.supportedGenerationMethods.includes("generateContent")) {
          console.log(`- Model Name: ${model.name.replace("models/", "")}`);
        }
      });
      console.log("------------------------------------------------");
      console.log("👉 Copy one of the names above and put it in server.js");
    } else {
      console.log("❌ Error:", data);
    }

  } catch (error) {
    console.error("❌ Failed:", error.message);
  }
}

listModels();