const API_URL = 'http://localhost:8000/posts';

const getToken = () => localStorage.getItem('token');

export const fetchFeed = async () => {
    const token = getToken();
    const response = await fetch(`${API_URL}/feed`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch feed');
    }

    return await response.json();
};

export const fetchPostById = async (postId: number) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/${postId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to fetch post details');
    }

    return await response.json();
};

export const likePost = async (postId: number) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/${postId}/like`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to like post');
    }
};

export const unlikePost = async (postId: number) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/${postId}/unlike`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error('Failed to unlike post');
    }
};

export const addCommentToPost = async (postId: number, text: string) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/${postId}/comment`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
    });

    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData.detail || 'Failed to add comment');
    }

    return responseData;
};


export const createPost = async ({
                                     caption,
                                     protein,
                                     carbs,
                                     fats,
                                     imageFile,
                                 }: {
    caption: string
    protein: number
    carbs: number
    fats: number
    imageFile: File
}) => {
    const token = localStorage.getItem("token")
    const formData = new FormData()
    formData.append("caption", caption)
    formData.append("protein", protein.toString())
    formData.append("carbs", carbs.toString())
    formData.append("fats", fats.toString())
    formData.append("file", imageFile)

    const response = await fetch("http://localhost:8000/posts/", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    })

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to create post")
    }

    return await response.json()
}

export const getUserPosts = async (userId: string | number) => {
    const token = localStorage.getItem("token")
    const response = await fetch(`http://localhost:8000/posts/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) {
        throw new Error("Failed to fetch user posts")
    }

    return await response.json()
}


export const getUserIdByUsername = async (username: string): Promise<number> => {
    const token = localStorage.getItem("token")
    const response = await fetch(`http://localhost:8000/auth/lookup/userid/${encodeURIComponent(username)}`, {
        headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) throw new Error("Failed to get user ID")
    const { user_id } = await response.json()
    return user_id
}

export const getUserPostsById = async (userId: number) => {
    const token = localStorage.getItem("token")
    const response = await fetch(`http://localhost:8000/posts/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) throw new Error("Failed to fetch user posts")
    return await response.json()
}
