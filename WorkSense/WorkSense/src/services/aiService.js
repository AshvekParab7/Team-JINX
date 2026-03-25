import * as FileSystem from 'expo-file-system/legacy';

const API_KEY = "YOUR_HUGGING_FACE_TOKEN";

// 🔥 convert image → base64
const toBase64 = async (uri) => {
    return await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
    });
};

// 🤖 call HuggingFace API (UPDATED URL + RETRY)
const analyzeImage = async (base64, retries = 5) => {
    try {
        const res = await fetch(
            "https://router.huggingface.co/hf-inference/models/google/vit-base-patch16-224",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    inputs: base64
                }),
            }
        );

        const data = await res.json();

        console.log("AI RESPONSE:", data);

        // 🔥 retry if model loading
        if (data.error && data.error.toLowerCase().includes("loading") && retries > 0) {
            console.log("⏳ retrying...");
            await new Promise(res => setTimeout(res, 3000));
            return analyzeImage(base64, retries - 1);
        }

        return data;

    } catch (err) {
        console.log("AI ERROR:", err);
        return [];
    }
};

// 🔥 SAFE LABEL EXTRACTION
const safeExtract = (res) => {
    if (!Array.isArray(res)) return [];
    return res.map(i => i.label?.toLowerCase() || "");
};

// 🔥 MAIN FUNCTION
export const analyzeWork = async (beforeUri, afterUri) => {

    try {
        const before64 = await toBase64(beforeUri);
        const after64 = await toBase64(afterUri);

        const beforeRes = await analyzeImage(before64);
        const afterRes = await analyzeImage(after64);

        if (!Array.isArray(beforeRes) || !Array.isArray(afterRes)) {
            return "⏳ AI loading... try again";
        }

        let beforeLabels = safeExtract(beforeRes);
        let afterLabels = safeExtract(afterRes);

        console.log("BEFORE:", beforeLabels);
        console.log("AFTER:", afterLabels);

        // 🔥 IGNORE USELESS OBJECTS (VERY IMPORTANT)
        const ignoreWords = ["dustbin", "trash can", "ashcan", "bin"];

        const filterLabels = (labels) =>
            labels.filter(label =>
                !ignoreWords.some(word => label.includes(word))
            );

        beforeLabels = filterLabels(beforeLabels);
        afterLabels = filterLabels(afterLabels);

        // 🔥 WEIGHT SYSTEM (SMART AI FEEL)
        const garbageWeights = {
            "plastic": 3,
            "bag": 3,
            "bottle": 2,
            "trash": 5,
            "garbage": 6,
            "waste": 5,
            "junk": 4,
            "dirty": 4,
            "pollution": 5,
            "litter": 4
        };

        const calculateScore = (labels) => {
            let score = 0;

            labels.forEach(label => {
                Object.keys(garbageWeights).forEach(word => {
                    if (label.includes(word)) {
                        score += garbageWeights[word];
                    }
                });
            });

            return score;
        };

        const beforeScore = calculateScore(beforeLabels);
        const afterScore = calculateScore(afterLabels);

        console.log("Scores:", beforeScore, afterScore);

        // 🔥 FINAL DECISION
        if (beforeScore > afterScore) {
            const improvement = Math.min(100, (beforeScore - afterScore) * 10);
            return `✅ Cleaned Successfully (${improvement}% improvement)`;
        }

        if (beforeScore === afterScore) {
            return "⚠ No significant improvement detected";
        }

        return "⚠ Work Not Proper (AI Detected)";

    } catch (err) {
        console.log("FINAL ERROR:", err);
        return "❌ AI Error occurred";
    }
};