export interface Comment {
    id: number;
    text: string;
    user: string;
}

export interface Post {
    id: number;
    caption: string;
    image_url: string;
    macros?: {
        calories?: number;
        protein?: number;
        carbs?: number;
        fats?: number;
    };
    likes: number;
    comments: Comment[];
}
