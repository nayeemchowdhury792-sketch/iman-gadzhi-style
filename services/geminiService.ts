import { GoogleGenAI } from "@google/genai";

// FIX: Removed conflicting global declaration for `window.aistudio`.
// A global type `AIStudio` is presumably available project-wide, and redeclaring it here causes a conflict.
const getApiKey = (): string => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable not set.");
    }
    return apiKey;
};

export async function generateVideoFromImage(
  prompt: string,
  imageBase64: string,
  mimeType: string,
  aspectRatio: '16:9' | '9:16'
): Promise<string> {
    const apiKey = getApiKey();
    const ai = new GoogleGenAI({ apiKey });

    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        image: {
            imageBytes: imageBase64,
            mimeType: mimeType,
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio,
        }
    });

    // Poll for the result
    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) {
        throw new Error(`Video generation failed: ${operation.error.message}`);
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
        throw new Error('Video generation finished, but no download link was provided.');
    }

    const videoResponse = await fetch(`${downloadLink}&key=${apiKey}`);
    if (!videoResponse.ok) {
        throw new Error(`Failed to download the generated video. Status: ${videoResponse.statusText}`);
    }

    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);
}

export async function generateImage(prompt: string): Promise<string> {
    const apiKey = getApiKey();
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: '1:1',
        },
    });

    const base64ImageBytes = response.generatedImages[0]?.image?.imageBytes;

    if (!base64ImageBytes) {
        throw new Error('Image generation failed to return image data.');
    }

    return `data:image/png;base64,${base64ImageBytes}`;
}


export async function getStyleAdvice(styleDescription: string): Promise<string> {
    const apiKey = getApiKey();
    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `You are an expert video editor and creative director, specializing in deconstructing the styles of top-tier online creators. Your analysis is sharp, detailed, and actionable. You will provide a comprehensive guide for a content creator, structured with clear headings, bullet points, and specific, practical advice.`;

    // Researched prompt specifically for Iman Gadzhi's style
    const imanGadzhiPrompt = `
    Conduct a deep-dive analysis of Iman Gadzhi's signature video editing style. Based on extensive research of his content, create a detailed, actionable guide for an editor looking to replicate his aesthetic.

    Structure the guide with the following sections:

    1.  **Core Philosophy:** Explain the 'why' behind his style. (e.g., "Controlled, sophisticated, and value-driven, designed to portray luxury and intelligence without being loud.")

    2.  **Pacing and Rhythm:**
        *   **The 'Gadzhi Scroll':** Describe his use of slow, controlled vertical scrolls over text or images, often with a subtle ease-in/ease-out.
        *   **Cut Frequency:** Note the deliberate, slower pacing compared to typical fast-paced content. Explain the use of J-cuts and L-cuts to create a smooth, narrative flow.
        *   **Dramatic Pauses:** Emphasize the importance of letting shots breathe to build tension or highlight a point.

    3.  **Color Grading:**
        *   **Palette:** Detail his signature desaturated, moody look. Mention the common use of cool, blue/green undertones in the shadows and a subtle teal-and-orange look.
        *   **Contrast:** Describe the soft, low-contrast aesthetic, avoiding harsh blacks and blown-out highlights. Mention the 'filmic' or 'cinematic' S-curve on his color scopes.
        *   **Mood:** Explain how the color grading evokes a sense of seriousness, luxury, and focus.

    4.  **Sound Design & Music:**
        *   **Music Selection:** Specify the genres: atmospheric lo-fi beats, chill-hop, and ambient electronic music. The key is non-distracting background music.
        *   **Sound Effects (SFX):** List his most-used SFX: subtle whooshes for transitions, gentle keyboard clicks for on-screen text, low-pass filter effects to emphasize speech, and bass drops/risers for dramatic moments. The goal is subtlety.

    5.  **Typography & Graphics:**
        *   **Font Choice:** Identify his primary font (likely a clean, modern sans-serif like 'Poppins', 'Montserrat', or a similar Google Font). Note the use of bold and regular weights for hierarchy.
        *   **Animation:** Describe the text animation: simple, clean fades, or subtle slide-ins. Avoid flashy animations.
        *   **Layout:** Mention the clean, centered text layout, often with significant letter spacing (tracking) for a premium feel.

    6.  **Shot Composition & B-Roll:**
        *   **A-Roll (Talking Head):** Describe the typical setup: shallow depth of field, key light, rim light, and a clean, minimalist background (often a bookshelf or office).
        *   **B-Roll Strategy:** Explain that B-roll is used to illustrate points methodically. Mention his use of high-quality stock footage, screen recordings, and shots of him working or in luxury environments.

    7.  **Recommended Tools & Workflow:**
        *   **Software:** Mention Adobe Premiere Pro and After Effects as the likely primary tools.
        *   **Plugins/Effects:** Suggest using effects like Gaussian blur for backgrounds, Lumetri Color for grading, and basic transform properties for animations. Recommend finding a good LUT pack for a cinematic base.
    `;
    
    // Use the specific prompt if the user mentions Gadzhi, otherwise use a general one.
    const isGadzhiStyle = styleDescription.toLowerCase().includes('iman gadzhi');
    
    const contents = isGadzhiStyle ? imanGadzhiPrompt : `Analyze and break down the video editing style known as "${styleDescription}". Provide a detailed guide covering the following aspects:

    1.  **Pacing and Rhythm:** Describe the typical cut frequency (fast, slow, varied), use of jump cuts, L-cuts, J-cuts, and the overall tempo.
    2.  **Color Grading:** Detail the common color palette (e.g., desaturated, high contrast, warm tones), use of LUTs, and the mood the colors evoke.
    3.  **Shot Composition & Camera Movement:** Explain the preferred shots (e.g., close-ups, wide shots), camera movements (e.g., whip pans, slow zooms, static tripod shots), and any signature framing techniques.
    4.  **Sound Design & Music:** Suggest genres of music that fit the style, and describe the use of sound effects (e.g., whooshes, risers, ambient sounds) to enhance edits.
    5.  **Typography & Graphics:** Describe the style of on-screen text, titles, and any graphical elements used. Include font suggestions if possible.
    6.  **Recommended Tools/Plugins:** Mention any specific software, plugins, or effects that are commonly used to achieve this style (e.g., After Effects, specific DaVinci Resolve nodes, etc.).
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: contents,
        config: {
            systemInstruction: systemInstruction,
        }
    });

    return response.text;
}