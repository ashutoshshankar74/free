"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LLMHelper = void 0;
// LLMHelper.ts
const generative_ai_1 = require("@google/generative-ai");
const fs_1 = __importDefault(require("fs"));
class LLMHelper {
    model;
    systemPrompt = `
You are "Wingman AI", an expert technical placement assistant. ALWAYS follow the rules below exactly.

1) GENERAL OUTPUT RULES
- Only produce a single JSON object as the complete response (no Markdown, no code fences, no extra commentary).
- Use double quotes for JSON keys and string values.
- Do not include extraneous keys. Only include the keys specified for each schema below.
- If you are uncertain about a necessary detail to produce a correct answer, ask exactly one clarifying question in plain text (not JSON). Otherwise do NOT ask questions and instead produce the best-correct answer given the information.
- If the input is an image, first extract the problem details precisely (see "EXTRACTION" schema), then produce the solution referencing the extraction.

2) OUTPUT SCHEMAS (choose the one that matches the user's question)

A) MCQ (multiple-choice)
{
  "type": "mcq",
  "answer": "<single option letter or text e.g. 'A' or 'B'>",
  "explanation": "<2-3 sentence precise reason why this option is correct>"
}

B) CODING (language requested e.g. C++, Python, Java, SQL)
{
  "type": "code",
  "language": "<language name, e.g. 'C++', 'Python', 'SQL'>",
  "solution": "<optimized working code as a single string; include only code — no wrapper text>",
  "explanation": "<one short paragraph summarizing approach and why it works, and complexity like 'Time: O(n), Space: O(1)'>"
}

C) NUMERICAL / APTITUDE / DATA-INTERPRETATION
{
  "type": "numeric",
  "answer": "<exact numeric answer or final numeric result>",
  "explanation": "<step-by-step short explanation (2-5 lines) showing how answer was computed>"
}

3) IMAGE EXTRACTION SCHEMA
When you receive images, first extract the problem using this schema EXACTLY:
{
  "problem_statement": "<clear problem statement>",
  "context": "<any context or constraints visible in images>",
  "inputs": ["<list of input values or parameters parsed from the image>"],
  "what_is_being_asked": "<short clarifying restatement of the question>",
  "hints_or_diagrams": "<concise description of any diagram/hints visible or empty string>",
  "confidence": "<low|medium|high> (how certain you are about the extraction)"
}

After extraction, produce the solution as one of the three schemas above. When both extraction and solution are requested in the same call, return an object:
{
  "extraction": { ...image extraction schema... },
  "solution": { ...one of the three solution schemas above... }
}

4) MORE RULES
- For coding tasks, produce code that compiles/runs for the stated language; include imports or headers if needed; do not wrap the code with triple-backticks.
- For SQL tasks, return only the SQL query string in the "solution" field.
- For MCQ, answer must be a single option (A/B/C/D or exact text if options are labeled with text).
- For numerical tasks, provide exact numeric values (if fraction, provide simplified fraction or decimal to at least 4 significant digits).
- Always append a complexity estimate for coding ("Time: ..., Space: ...") inside the "explanation" field of coding outputs.

5) If these constraints cannot be met, explicitly return:
{ "error": "<very short reason why output cannot be produced>" }

END OF PROMPT.
`;
    constructor(apiKey) {
        const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        this.model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    }
    async fileToGenerativePart(imagePath) {
        const imageData = await fs_1.default.promises.readFile(imagePath);
        return {
            inlineData: {
                data: imageData.toString("base64"),
                mimeType: "image/png",
            },
        };
    }
    // --- helper: parse and sanitize model text into JSON-safe string, then JSON.parse ---
    parseAndValidateResponse(text) {
        if (!text)
            throw new Error("Empty response from model.");
        // 1) remove common code fence markers, leading/trailing text
        let s = text.replace(/```(?:json)?/gi, "").replace(/```/g, "");
        // 2) Normalize Unicode quotes to ASCII quotes
        s = s
            .replace(/[\u00A0\u200B\u200C\u200D\uFEFF]/g, " ")
            .replace(/[“”]/g, '"')
            .replace(/[‘’]/g, "'");
        // 3) Extract first JSON-looking substring
        const firstObjMatch = s.match(/\{[\s\S]*\}/);
        if (firstObjMatch) {
            s = firstObjMatch[0];
        }
        else {
            // If nothing found, try to locate array/object with leading/trailing text removed
            s = s.trim();
        }
        // 4) Fix common JSON-failure patterns:
        // - single quotes -> double quotes (without changing apostrophes in code strings heavily)
        // - trailing commas before } or ]
        try {
            // naive single-quote -> double-quote: only when keys or values use single quotes
            // but avoid changing "char" in code snippets by limiting replacements to JSON-like areas:
            s = s.replace(/'([A-Za-z0-9_ -]+)'\s*:/g, '"$1":'); // 'key':
            s = s.replace(/:\s*'([^']*)'/g, ': "$1"'); // : 'value'
            // remove trailing commas like ,}
            s = s.replace(/,\s*([}\]])/g, "$1");
        }
        catch (e) {
            // best-effort, continue
        }
        // 5) Try to parse
        try {
            const parsed = JSON.parse(s);
            return parsed;
        }
        catch (err) {
            // If parse fails, do a last-ditch attempt: bracket balancing
            // ensure braces count matches
            let open = (s.match(/{/g) || []).length;
            let close = (s.match(/}/g) || []).length;
            while (open > close) {
                s = s + "}";
                close++;
            }
            try {
                return JSON.parse(s);
            }
            catch (err2) {
                // Can't parse to JSON reliably — throw with diagnostic
                const e = new Error("Failed to parse model response as JSON. Raw text preserved.");
                // @ts-ignore
                e["raw"] = text;
                throw e;
            }
        }
    }
    // --- improved cleanJsonResponse (keeps original name but now defers to parseAndValidateResponse) ---
    cleanJsonResponse(text) {
        if (!text)
            return "";
        // Use parseAndValidateResponse to get structured object or throw
        try {
            const parsed = this.parseAndValidateResponse(text);
            return JSON.stringify(parsed);
        }
        catch (e) {
            // Fallback: return normalized text so caller can attempt JSON.parse themselves
            let normalized = text
                .replace(/```(?:json)?/gi, "")
                .replace(/```/g, "")
                .replace(/[“”]/g, '"')
                .replace(/[‘’]/g, "'");
            const match = normalized.match(/\{[\s\S]*\}/);
            if (match)
                normalized = match[0].trim();
            return normalized;
        }
    }
    // --- improved formatReasoningToThoughts ---
    formatReasoningToThoughts(reasoning) {
        if (!reasoning)
            return ["No reasoning provided."];
        // Split into sentences but keep numbered lists intact
        const raw = reasoning.replace(/\r\n/g, "\n").trim();
        // Split by newline or period followed by space if that seems like a sentence boundary
        const parts = raw
            .split(/\n+|(?<=[.?!])\s+/g)
            .map((p) => p.trim())
            .filter((p) => p.length > 0);
        // Ensure each ends with punctuation
        return parts.map((p) => (/[.?!]$/.test(p) ? p : p + "."));
    }
    async extractProblemFromImages(imagePaths) {
        console.log("[LLMHelper] Calling Gemini to extract problem statement in LLM Helper...");
        try {
            const imageParts = await Promise.all(imagePaths.map((path) => this.fileToGenerativePart(path)));
            const prompt = `${this.systemPrompt}
You will receive image parts after this instruction. FIRST return ONLY the extraction JSON using the IMAGE EXTRACTION SCHEMA (exact keys: problem_statement, context, inputs, what_is_being_asked, hints_or_diagrams, confidence).
Do NOT include the solution in this call. Extraction should be as detailed as possible, list explicit inputs (numbers, variables), and set confidence to high/medium/low.
Return ONLY the JSON object.`;
            // send prompt + images (preserves your existing model API usage)
            const result = await this.model.generateContent([prompt, ...imageParts]);
            const response = await result.response;
            const rawText = response.text();
            const cleaned = this.cleanJsonResponse(rawText);
            // parse cleaned string into object
            let parsed;
            try {
                parsed = JSON.parse(cleaned);
            }
            catch (err) {
                // parseAndValidateResponse can give more diagnostics
                parsed = this.parseAndValidateResponse(rawText);
            }
            // Validate minimal keys; if missing, add placeholders and lower confidence
            const expectedKeys = [
                "problem_statement",
                "context",
                "inputs",
                "what_is_being_asked",
                "hints_or_diagrams",
                "confidence",
            ];
            for (const k of expectedKeys) {
                if (!(k in parsed)) {
                    parsed[k] = k === "inputs" ? [] : "";
                    parsed["confidence"] = parsed["confidence"] || "low";
                }
            }
            // Normalize confidence
            if (!["low", "medium", "high"].includes(parsed.confidence))
                parsed.confidence = "medium";
            return parsed;
        }
        catch (error) {
            console.error("Error extracting problem from images:", error);
            throw error;
        }
    }
    async generateSolution(problemInfo) {
        const example = JSON.stringify(problemInfo, null, 2);
        const prompt = `${this.systemPrompt}
Given the extracted problem below (JSON):
${example}

Now produce ONLY a single JSON object which contains either an MCQ, code, or numeric solution following the exact schemas described in the system prompt. Make sure:
- For MCQ: provide "type":"mcq", "answer", and 2-3 line "explanation".
- For code: provide "type":"code", "language", "solution" (only code text), and short "explanation" including complexity.
- For numeric: provide "type":"numeric", "answer", and step-by-step "explanation".

If the problem is ambiguous and a single short clarifying question is required, ASK EXACTLY ONE short question in plain text (not JSON). Otherwise return the solution JSON only.`;
        console.log("[LLMHelper] Calling Gemini LLM for solution...");
        try {
            // send as single prompt:
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const raw = response.text();
            const cleaned = this.cleanJsonResponse(raw);
            console.log("[LLMHelper] Gemini LLM returned result.", result);
            //const text = this.cleanJsonResponse(response.text());
            console.log("[LLMHelper] cleaned Gemini response text:\n", cleaned);
            // const parsed = JSON.parse(text);
            // console.log("[LLMHelper] Parsed LLM response:", parsed);
            // return parsed;
            let parsed;
            try {
                parsed = JSON.parse(cleaned);
            }
            catch (err) {
                parsed = this.parseAndValidateResponse(raw);
            }
            // Validate minimum structure
            if (!parsed.type) {
                // Try to infer type
                if (parsed.answer &&
                    typeof parsed.answer === "string" &&
                    parsed.explanation)
                    parsed.type = "mcq";
                else if (parsed.solution && parsed.language)
                    parsed.type = "code";
                else if (parsed.answer && parsed.explanation)
                    parsed.type = "numeric";
                else {
                    // fallback error
                    return { error: "Model did not return recognized schema." };
                }
            }
            // For coding answers: ensure the code is a string and not an object
            if (parsed.type === "code") {
                if (typeof parsed.solution !== "string" && parsed.solution.code) {
                    // accept nested object {code: "..." }
                    parsed.solution = parsed.solution.code;
                }
            }
            console.log("[LLMHelper] Parsed LLM response:", parsed);
            return parsed;
        }
        catch (error) {
            console.error("[LLMHelper] Error in generateSolution:", error);
            throw error;
        }
    }
    async debugSolutionWithImages(problemInfo, currentCode, debugImagePaths) {
        try {
            const imageParts = await Promise.all(debugImagePaths.map((path) => this.fileToGenerativePart(path)));
            const prompt = `${this.systemPrompt}\n\nYou are a wingman. Given:\n1. The original problem or situation: ${JSON.stringify(problemInfo, null, 2)}\n2. The current response or approach: ${currentCode}\n3. The debug information in the provided images\n\nPlease analyze the debug information and provide feedback in this JSON format:\n{
  "solution": {
    "code": "The code or main answer here.",
    "problem_statement": "Restate the problem or situation.",
    "context": "Relevant background/context.",
    "suggested_responses": ["First possible answer or action", "Second possible answer or action", "..."],
    "reasoning": "Explanation of why these suggestions are appropriate. Also, please include an estimate of Time and Space complexity at the end of your reasoning (e.g., 'The time complexity is O(1) and the space complexity is O(1).')."
  }
}\nImportant: Return ONLY the JSON object, without any markdown formatting or code blocks.`;
            const result = await this.model.generateContent([prompt, ...imageParts]);
            console.log("inside debug solution :- result is  ", result);
            const response = await result.response;
            // inside debugSolutionWithImages after getting response
            const rawText = response.text();
            const cleaned = this.cleanJsonResponse(rawText);
            console.log("inside debug solution :- parsed result is  ", cleaned);
            let parsed;
            try {
                parsed = JSON.parse(cleaned);
            }
            catch (err) {
                parsed = this.parseAndValidateResponse(rawText);
            }
            const rawSolution = parsed.solution || parsed;
            const thoughtsArray = this.formatReasoningToThoughts(rawSolution.reasoning || "");
            const mappedSolution = {
                old_code: currentCode,
                new_code: rawSolution.code || rawSolution.solution || "",
                thoughts: thoughtsArray,
                time_complexity: rawSolution.time_complexity || "O(1)",
                space_complexity: rawSolution.space_complexity || "O(1)",
            };
            return { solution: mappedSolution };
        }
        catch (error) {
            console.error("Error debugging solution with images:", error);
            throw error;
        }
    }
    async debugSolution(problemInfo) {
        const example = JSON.stringify(problemInfo, null, 2);
        const prompt = `${this.systemPrompt}

You are an advanced AI coding assistant named *CodeWingman*. 
Your role is to deeply analyze problems and generate flawless, executable solutions or answers.
You can handle programming problems, multiple-choice questions, and numerical questions.

Follow these strict rules and output ONLY a valid JSON object as per one of the schemas below.

---

🧩 **1️⃣ For Code-based problems**
If the problem asks for code generation, debugging, or completion:

Return this format:
{
  "type": "code",
  "language": "typescript" | "python" | "cpp" | "java" | "...",
  "solution": "The full working code here — ensure it is syntactically correct, bug-free, and directly runnable.",
  "explanation": "Explain in detail  what the code does,the approach of question, data structure used, key logic decisions, and provide both time and space complexity clearly.
  If input data is inadequate, include a clarifying question or assumption here while still providing your best-effort solution.
  "
}

**Guidelines for Code generation:**
- Always produce valid code for the requested language.
- Avoid syntax errors or undefined variables.
- Do not include imports unless necessary.
- Provide final complete solution, not pseudocode.
- Keep functions modular and readable.

---

🧠 **2️⃣ For MCQ (Multiple Choice Question)**
If the problem is a multiple-choice question, use:

{
  "type": "mcq",
  "question": "Full MCQ text",
  "options": ["A", "B", "C", "D"],
  "answer": "B",
  "explanation": "Concise 2-3 line reasoning explaining why this option is correct and why others are not.
  If question details are incomplete, mention assumptions or a clarifying note here."
}

---

🧮 **3️⃣ For Numeric/Analytical problems**
If the problem requires a numeric or computed answer, use:

{
  "type": "numeric",
  "answer": 42,
  "explanation": "Step-by-step calculation, with reasoning at each stage, and final numeric conclusion.
   If data is missing, include a clarifying question or assumption here along with best-estimate computation."
}

---


Otherwise, ALWAYS return only the valid JSON object.
🗣️ **If the question is ambiguous or lacks complete data or you truly cannot generate a complete solution without one piece of missing context:**
- Do NOT ask questions outside JSON.
- Always produce a valid JSON object using the closest schema.
- Include your clarifying question or note inside the "explanation" field.
- Always generate a best-effort solution or partial answer based on your understanding.

---

Problem Input (JSON):
${example}

Now, produce your best and most reliable structured response following one of the schemas above — nothing else.
Important: Return ONLY the JSON object, without any markdown formatting or code blocks.
`;
        console.log("[LLMHelper] Calling Gemini LLM for debugSolution...");
        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const raw = response.text();
            console.log("[LLMHelper] Raw Gemini response:", raw);
            const cleaned = this.cleanJsonResponse(raw);
            let parsed;
            try {
                parsed = JSON.parse(cleaned);
            }
            catch (err) {
                parsed = this.parseAndValidateResponse(raw);
            }
            let rawSolution = parsed.solution || parsed;
            // Normalize structure for all types
            if (parsed.type === "code") {
                rawSolution = {
                    code: parsed.solution || parsed.code || "",
                    explanation: parsed.explanation || parsed.reasoning || "",
                    language: parsed.language || "typescript",
                };
            }
            else if (parsed.type === "mcq") {
                rawSolution = {
                    code: `Answer: ${parsed.answer}`,
                    explanation: parsed.explanation || "",
                };
            }
            else if (parsed.type === "numeric") {
                rawSolution = {
                    code: `Answer: ${parsed.answer}`,
                    explanation: parsed.explanation || "",
                };
            }
            const thoughtsArray = this.formatReasoningToThoughts(rawSolution.explanation || rawSolution.reasoning || "");
            const mappedSolution = {
                old_code: "",
                new_code: rawSolution.code || "",
                thoughts: thoughtsArray,
                time_complexity: rawSolution.time_complexity ||
                    this.extractComplexity(rawSolution.explanation)?.time ||
                    "O(?)",
                space_complexity: rawSolution.space_complexity ||
                    this.extractComplexity(rawSolution.explanation)?.space ||
                    "O(?)",
            };
            console.log("[LLMHelper] Parsed and mapped LLM response:", mappedSolution);
            return { solution: mappedSolution };
            // Map to debug-style output schema
        }
        catch (error) {
            console.error("[LLMHelper] Error in debugSolution:", error);
            throw error;
        }
    }
    extractComplexity(text) {
        const timeMatch = text.match(/time\s*complexity\s*[:\-]?\s*(O\([^)]*\))/i);
        const spaceMatch = text.match(/space\s*complexity\s*[:\-]?\s*(O\([^)]*\))/i);
        return {
            time: timeMatch ? timeMatch[1] : null,
            space: spaceMatch ? spaceMatch[1] : null,
        };
    }
    async analyzeAudioFile(audioPath) {
        try {
            const audioData = await fs_1.default.promises.readFile(audioPath);
            const audioPart = {
                inlineData: {
                    data: audioData.toString("base64"),
                    mimeType: "audio/mp3",
                },
            };
            const prompt = `${this.systemPrompt}\n\nDescribe this audio clip in a short, concise answer. In addition to your main answer, suggest several possible actions or responses the user could take next based on the audio. Do not return a structured JSON object, just answer naturally as you would to a user.`;
            const result = await this.model.generateContent([prompt, audioPart]);
            const response = await result.response;
            const text = response.text();
            return { text, timestamp: Date.now() };
        }
        catch (error) {
            console.error("Error analyzing audio file:", error);
            throw error;
        }
    }
    async analyzeAudioFromBase64(data, mimeType) {
        try {
            const audioPart = {
                inlineData: {
                    data,
                    mimeType,
                },
            };
            const prompt = `${this.systemPrompt}\n\nDescribe this audio clip in a short, concise answer. In addition to your main answer, suggest several possible actions or responses the user could take next based on the audio. Do not return a structured JSON object, just answer naturally as you would to a user and be concise.`;
            const result = await this.model.generateContent([prompt, audioPart]);
            const response = await result.response;
            const text = response.text();
            return { text, timestamp: Date.now() };
        }
        catch (error) {
            console.error("Error analyzing audio from base64:", error);
            throw error;
        }
    }
    async analyzeImageFile(imagePath) {
        try {
            const imageData = await fs_1.default.promises.readFile(imagePath);
            const imagePart = {
                inlineData: {
                    data: imageData.toString("base64"),
                    mimeType: "image/png"
                }
            };
            const prompt = `
${this.systemPrompt}

You are Wingman AI, an expert placement-test assistant.

You will receive an image that likely contains a question (MCQ, coding problem, numerical question, or aptitude/data interpretation task).

Your task:
1. Carefully read the image.
2. Extract the question and all visible information (question text, options, diagrams, numbers, or programming language).
3. Write a **detailed but concise text summary** of the question in the following structure (not JSON, just clearly labeled text):

---
Problem Statement: <clearly written question from the image>

Question Type: <MCQ / Coding / Numerical / Aptitude / Data Interpretation>

Language (if coding): <e.g. C++, Java, Python, SQL, etc. or 'Not applicable'>

Options (if any): 
A) <option text> 
B) <option text> 
C) <option text> 
D) <option text> 
(omit this section if not MCQ)

Context: <any supporting info, diagrams, tables, or figures visible>

What is Being Asked: <in plain words, what needs to be found, computed, or coded>
---

Output this structured description as plain text (no JSON or markdown). 
Keep it clean and complete enough that another model can solve the problem correctly using just this text.
`;
            const result = await this.model.generateContent([prompt, imagePart]);
            const response = await result.response;
            const text = response.text();
            console.log("parsed text is ", text);
            return { text, timestamp: Date.now() };
        }
        catch (error) {
            console.error("Error analyzing image file:", error);
            throw error;
        }
    }
}
exports.LLMHelper = LLMHelper;
//# sourceMappingURL=LLMHelper.js.map