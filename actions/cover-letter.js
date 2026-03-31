"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); // Note: model name check kar lein (gemini-1.5-flash standard hai)

export async function generateCoverLetter(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");
//Prompt for generating coverletter
const prompt = `
    Write a highly professional and tailored business cover letter based on the following details:

    1. CANDIDATE PERSONAL DETAILS (FOR VERTICAL HEADER):
    - Name: ${data.name}
    - Email: ${data.email}
    - Phone: ${data.phone}
    - Address: ${data.address}
    - Date of Letter: ${data.date}

    2. TARGET APPLICATION:
    - Job Title: ${data.jobTitle}
    - Company Name: ${data.companyName}
    
    3. CANDIDATE PROFESSIONAL CONTEXT (from Profile):
    - Industry: ${user.industry}
    - Years of Total Experience: ${user.experience}
    - Key Skills: ${user.skills?.join(", ")}
    - Background/Bio: ${user.bio}
    
    4. JOB DESCRIPTION / REQUIREMENTS:
    ${data.jobDescription}
    
    STRICT ARCHITECTURAL REQUIREMENTS (CRITICAL):
    - HEADER LAYOUT: Start with the candidate's contact details. You MUST place each item on a NEW LINE using the '<br>' tag.
      Example Format:
      ${data.name}<br>
      ${data.address}<br>
      ${data.phone}<br>
      ${data.email}<br>
      <br>
      ${data.date}<br>

    - LENGTH CONTROL (STRICT): The letter must be concise and fit on a single A4 page. Strictly keep the total word count under 300 words. Do not over-explain; focus on high-impact sentences.
    
    - PARAGRAPH SPACING (MANDATORY): You MUST leave exactly one empty line between every paragraph. Do not bunch the text together. Press 'Enter' twice after every paragraph to ensure a clear visual gap.
    
    - BODY STRUCTURE: 
      Paragraph 1: Introduction and interest.
      (Empty Line)
      Paragraph 2: Deep dive into skills and how they match the Job Description.
      (Empty Line)
      Paragraph 3: Why you are a fit for ${data.companyName} and a call to action.

    - NO HORIZONTAL LISTS: Do not put Name, Address, Phone, or Email on the same line.
    - SALUTATION: Use "Dear Hiring Manager at ${data.companyName}," or "Dear ${data.companyName} Team,".
    - NO PLACEHOLDERS: Strictly DO NOT use brackets like [Your Name], [Date], or [Company Address].
    - TONE: Professional, confident, and enthusiastic.
    - SIGN-OFF: End with "Sincerely," followed by a '<br>' tag and then "${data.name}".

    Format the final output in clean Markdown. Double-check that there is a clear empty line (gap) between paragraphs for a professional look.
  `;

  try {
    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();

    const coverLetter = await db.coverLetter.create({
      data: {
        content,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        status: "completed",
        userId: user.id,
      },
    });

    return coverLetter;
  } catch (error) {
    console.error("Error generating cover letter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function getCoverLetters() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findUnique({
    where: {
      id,
      userId: user.id,
    },
  });
}

export async function deleteCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.delete({
    where: {
      id,
      userId: user.id,
    },
  });
}