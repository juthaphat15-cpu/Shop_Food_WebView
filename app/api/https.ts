const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

const BASE_HEADERS = {
    "apikey": API_KEY,
    "Authorization": `Bearer ${API_KEY}`,
};

// สำหรับดึงข้อมูล (GET)
export const Get = async (url: string) => {
    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                ...BASE_HEADERS,
                "Content-Type": "application/json",
                Prefer: "count=exact"
            },
        });
        if (!response.ok) throw new Error("Fetch Error");
        return await response.json();
    } catch (error) {
        console.error("GET Error:", error);
        return null;
    }
};

export const Post = async (url: string, method: "POST" | "PATCH" | "DELETE", payload?: any) => {
    try {
        const isFormData = payload instanceof FormData;

        const response = await fetch(url, {
            method: method,
            headers: isFormData
                ? { "apikey": API_KEY, "Authorization": `Bearer ${API_KEY}` }
                : {
                    "apikey": API_KEY,
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                    "Prefer": "return=representation"
                },
            body: isFormData ? payload : (payload ? JSON.stringify(payload) : undefined),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || "Update Error");
        }

        const textData = await response.text();

        return textData ? JSON.parse(textData) : true;

    } catch (error: any) {
        console.error(`${method} Error:`, error.message);
        throw error;
    }
};