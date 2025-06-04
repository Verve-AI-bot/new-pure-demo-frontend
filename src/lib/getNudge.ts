// @app.post("/nudge/{session_id}")
// async def generate_nudge(session_id: str, request: Request):
//     body = await request.json()
//     product_name = body.get("product_name")
//     if not product_name:
//         return {"error": "No product name provided"}

//     if session_id not in sessions:
//         sessions[session_id] = [SystemMessage(content=system_prompt)]

//     # Create the product context and instruction
//     product_context = (
//         f"User is viewing product: {product_name}.\n"
//         f"Choose one ingredient in the product and give a short, punchy benefit for it. "
//         f"For example: 'The Glow Boost Serum is infused with Vitamin C that breaks up dark spots. "
//         f"The Caffeine in the Rejuvenating Eye Cream boosts circulation to deflate puffiness and brighten tired eyes.'"
//     )

//     sessions[session_id].append(SystemMessage(content=product_context))

//     # Query the LLM using LangChain's ChatOpenAI
//     nudge_response = llm([
//         SystemMessage(content=system_prompt),
//         HumanMessage(content=product_context)
//     ])

//     # Add nudge to session
//     sessions[session_id].append(AIMessage(content=nudge_response.content))

//     return {
//         "message": f"Product '{product_name}' added to session context.",
//         "nudge": nudge_response.content.strip()
//     }

// utils/api.js or utils/productApi.js

import { getOrCreateSessionId } from "./helpers";

type ProductContext = {
  productName: string;
};

export const getNudge = async ({ productName }: ProductContext) => {
  const sessionId = getOrCreateSessionId();
  try {
    const response = await fetch(
      `https://textagentbaseline-kekj.onrender.com/nudge/${sessionId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ product_name: productName }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to send product name: ${response.status}`);
    }

    const data = await response.json();
    console.log("Nudge response:", data);
    return data;
  } catch (error) {
    console.error("Error sending product name:", error);
    return null;
  }
};
