const API_URL = "http://localhost:8000"

const getToken = () => localStorage.getItem("token")

export const searchUsers = async (searchText: string) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/auth/search?username=${searchText}`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) throw new Error("Failed to search users")
    return await response.json()
}

export const getFriends = async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/friends`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) throw new Error("Failed to fetch friends")
    return await response.json()
}

export const getSentRequests = async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/sent-requests`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) throw new Error("Failed to fetch sent requests")
    return await response.json()
}

export const getPendingRequests = async () => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/pending-requests`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) throw new Error("Failed to fetch pending requests")
    return await response.json()
}

export const sendFriendRequest = async (receiverId: number) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/send-request`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ receiver_id: receiverId }),
    })

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to send friend request")
    }
}

export const removeFriend = async (friendshipId: number) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/remove-friend/${friendshipId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    })

    if (!response.ok) throw new Error("Failed to remove friend")
}

export const acceptFriendRequest = async (requestId: number) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/accept-request/${requestId}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    })

    if (!response.ok) throw new Error("Failed to accept request")
}

export const rejectFriendRequest = async (requestId: number) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/friends/reject-request/${requestId}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    })

    if (!response.ok) throw new Error("Failed to reject request")
}

export const getUsernameFromId = async (userId: number) => {
    const token = getToken()
    const response = await fetch(`${API_URL}/auth/lookup/username/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) throw new Error("Failed to fetch username")
    return await response.json()
}
