import { NextRequest } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

interface InterviewRequest {
  type: string;
  role: string;
  level: string;
  techstack: string;
  amount: string;
  userid: string;
}

export async function POST(request: NextRequest) {
  console.log("✅ Route triggered");

  try {
    const body = await request.json() as InterviewRequest;
    const { type, role, level, techstack, amount, userid } = body;

    if (!role || !techstack || !amount || !userid) {
      console.log("❌ Missing required fields");
      return Response.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_API_KEY;
    console.log("🔍 Step 2: API Key Loaded:", apiKey ? "✅ Yes" : "❌ No");

    if (!apiKey) {
      return Response.json({ success: false, error: "Missing Gemini API key" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-001" });

    // ✅ Updated prompt from reference code
    const prompt = `Prepare questions for a job interview.
The job role is ${role}.
The job experience level is ${level}.
The tech stack used in the job is: ${techstack}.
The focus between behavioural and technical questions should lean towards: ${type}.
The amount of questions required is: ${amount}.
Please return only the questions, without any additional text.
The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
Return the questions formatted like this:
["Question 1", "Question 2", "Question 3"]

Thank you! <3`;

    console.log("🔍 Step 3: Prompt ready");

    let questionsText: string;
    try {
      const result = await model.generateContent(prompt);
      questionsText = result.response.text();
      console.log("🔍 Step 4: Gemini response received");
    } catch (genError: any) {
      console.error("❌ Gemini generation failed:", genError?.message || genError);
      return Response.json({ success: false, error: "AI generation failed (Gemini API issue)" }, { status: 500 });
    }

    let parsedQuestions: string[];
    try {
      const cleaned = questionsText.replace(/```json|```/g, "").trim();
      parsedQuestions = JSON.parse(cleaned);
      if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
        throw new Error("Invalid format");
      }
      console.log("🔍 Step 5: Parsed questions:", parsedQuestions);
    } catch (parseError) {
      console.error("❌ Failed to parse Gemini output:", questionsText, parseError);
      return Response.json({ success: false, error: "Invalid AI output format" }, { status: 500 });
    }

    const interview = {
      role,
      type,
      level,
      techstack: techstack.split(",").map(s => s.trim()),
      questions: parsedQuestions,
      userId: userid,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    try {
      console.log("🔍 Step 6: Saving to Firestore...");
      await db.collection("interviews").add(interview);
      console.log("✅ Interview saved successfully");
    } catch (dbError) {
      console.error("❌ Firestore save failed:", dbError);
      return Response.json({ success: false, error: "Database save failed" }, { status: 500 });
    }

    return Response.json({ success: true, data: { interviewId: "Thank You!" } }, { status: 200 });

  } catch (error) {
    console.error("❌ Unhandled error in POST:", error);
    return Response.json({ success: false, error: "Unexpected server error" }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}