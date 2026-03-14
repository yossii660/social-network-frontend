import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import PostCard from "../components/PostCard";

function DashboardPage() {
    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");

    const defaultImage = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

    const [user, setUser] = useState(null);
    const [message, setMessage] = useState("");
    const [profileImageUrl, setProfileImageUrl] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [newPostContent, setNewPostContent] = useState("");
    const [myPosts, setMyPosts] = useState([]);
    const [feedPosts, setFeedPosts] = useState([]);

    const loadUser = async () => {
        const response = await api.get(`/api/users/me?userId=${userId}`);
        return response.data;
    };

    const loadMyPosts = async () => {
        const response = await api.get(`/api/posts/my?userId=${userId}`);
        return response.data;
    };

    const loadFeed = async () => {
        const response = await api.get(`/api/feed?userId=${userId}`);
        return response.data;
    };

    useEffect(() => {
        if (!userId) {
            navigate("/login");
            return;
        }

        let isMounted = true;

        const initDashboard = async () => {
            try {
                const [userData, myPostsData, feedData] = await Promise.all([
                    loadUser(),
                    loadMyPosts(),
                    loadFeed(),
                ]);

                if (!isMounted) return;

                if (userData.success) {
                    setUser(userData);
                    setProfileImageUrl(userData.profileImageUrl || "");
                }

                if (myPostsData.success) {
                    setMyPosts(myPostsData.posts || []);
                }

                if (feedData.success) {
                    setFeedPosts(feedData.posts || []);
                }
            } catch (error) {
                console.error(error);
                if (isMounted) {
                    setMessage("שגיאת שרת בטעינת הדשבורד");
                }
            }
        };

        initDashboard();

        return () => {
            isMounted = false;
        };
    }, [userId, navigate]);

    const refreshAll = async () => {
        try {
            const [userData, myPostsData, feedData] = await Promise.all([
                loadUser(),
                loadMyPosts(),
                loadFeed(),
            ]);

            if (userData.success) {
                setUser(userData);
                setProfileImageUrl(userData.profileImageUrl || "");
            }

            if (myPostsData.success) {
                setMyPosts(myPostsData.posts || []);
            }

            if (feedData.success) {
                setFeedPosts(feedData.posts || []);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת ברענון הנתונים");
        }
    };

    const updateProfileImage = async () => {
        try {
            const response = await api.post("/api/users/profile-image", {
                userId: Number(userId),
                profileImageUrl: profileImageUrl,
            });

            if (response.data.success) {
                setMessage("תמונת הפרופיל עודכנה");
                await refreshAll();
            } else {
                setMessage("עדכון תמונת פרופיל נכשל");
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת בעדכון תמונת פרופיל");
        }
    };

    const searchUsers = async (value) => {
        setSearchQuery(value);

        if (value.trim().length < 3) {
            setSearchResults([]);
            return;
        }

        try {
            const response = await api.get(
                `/api/users/search?userId=${userId}&query=${encodeURIComponent(value)}`
            );

            if (response.data.success) {
                setSearchResults(response.data.users || []);
            } else {
                setMessage("חיפוש משתמשים נכשל");
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת בחיפוש משתמשים");
        }
    };

    const followUser = async (followedId) => {
        try {
            const response = await api.post("/api/follows/follow", {
                followerId: Number(userId),
                followedId: followedId,
            });

            if (response.data.success) {
                setMessage("בוצע Follow");
                await searchUsers(searchQuery);
                await refreshAll();
            } else {
                setMessage(`Follow נכשל. קוד שגיאה: ${response.data.errorCode}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת ב-Follow");
        }
    };

    const unfollowUser = async (followedId) => {
        try {
            const response = await api.post("/api/follows/unfollow", {
                followerId: Number(userId),
                followedId: followedId,
            });

            if (response.data.success) {
                setMessage("בוצע Unfollow");
                await searchUsers(searchQuery);
                await refreshAll();
            } else {
                setMessage(`Unfollow נכשל. קוד שגיאה: ${response.data.errorCode}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת ב-Unfollow");
        }
    };

    const createPost = async () => {
        const cleanContent = newPostContent.trim();

        if (!cleanContent) {
            setMessage("אי אפשר לפרסם פוסט ריק");
            return;
        }

        if (cleanContent.length > 500) {
            setMessage("פוסט יכול להיות עד 500 תווים");
            return;
        }

        try {
            const response = await api.post("/api/posts/create", {
                userId: Number(userId),
                content: cleanContent,
            });

            if (response.data.success) {
                setMessage("הפוסט נוצר בהצלחה");
                setNewPostContent("");
                await refreshAll();
            } else {
                setMessage(`יצירת פוסט נכשלה. קוד שגיאה: ${response.data.errorCode}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת ביצירת פוסט");
        }
    };

    const likePost = async (postId) => {
        try {
            const response = await api.post("/api/posts/like", {
                userId: Number(userId),
                postId: postId,
            });

            if (response.data.success) {
                const [myPostsData, feedData] = await Promise.all([
                    loadMyPosts(),
                    loadFeed(),
                ]);

                if (myPostsData.success) {
                    setMyPosts(myPostsData.posts || []);
                }

                if (feedData.success) {
                    setFeedPosts(feedData.posts || []);
                }
            } else {
                setMessage(`לייק נכשל. קוד שגיאה: ${response.data.errorCode}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת בלייק");
        }
    };

    const unlikePost = async (postId) => {
        try {
            const response = await api.post("/api/posts/unlike", {
                userId: Number(userId),
                postId: postId,
            });

            if (response.data.success) {
                const [myPostsData, feedData] = await Promise.all([
                    loadMyPosts(),
                    loadFeed(),
                ]);

                if (myPostsData.success) {
                    setMyPosts(myPostsData.posts || []);
                }

                if (feedData.success) {
                    setFeedPosts(feedData.posts || []);
                }
            } else {
                setMessage(`הסרת לייק נכשלה. קוד שגיאה: ${response.data.errorCode}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת בהסרת לייק");
        }
    };

    const deletePost = async (postId) => {
        try {
            const response = await api.delete(`/api/posts/${postId}?userId=${userId}`);

            if (response.data.success) {
                setMessage("הפוסט נמחק");
                await refreshAll();
            } else {
                setMessage(`מחיקת פוסט נכשלה. קוד שגיאה: ${response.data.errorCode}`);
            }
        } catch (error) {
            console.error(error);
            setMessage("שגיאת שרת במחיקת פוסט");
        }
    };

    const logout = () => {
        localStorage.removeItem("userId");
        localStorage.removeItem("username");
        navigate("/login");
    };

    if (!user) {
        return <div className="dashboard">Loading...</div>;
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1 className="dashboard-title">The Social Network</h1>
                <button className="btn btn-secondary" onClick={logout}>
                    Logout
                </button>
            </div>

            <div className="section">
                <h2>My Profile</h2>

                <div className="profile-top">
                    <img
                        className="profile-image"
                        src={user.profileImageUrl || defaultImage}
                        alt="profile"
                        width="100"
                        height="100"
                        onError={(e) => {
                            e.target.src = defaultImage;
                        }}
                    />

                    <div>
                        <p>
                            <strong>Username:</strong> {user.username}
                        </p>
                    </div>
                </div>

                <div className="profile-stats">
                    <div className="stat-box">
                        Posts
                        <strong>{user.postCount}</strong>
                    </div>
                    <div className="stat-box">
                        Followers
                        <strong>{user.followersCount}</strong>
                    </div>
                    <div className="stat-box">
                        Following
                        <strong>{user.followingCount}</strong>
                    </div>
                </div>

                <div className="row" style={{ marginTop: "15px" }}>
                    <input
                        className="input"
                        type="text"
                        placeholder="Profile image URL"
                        value={profileImageUrl}
                        onChange={(e) => setProfileImageUrl(e.target.value)}
                    />
                    <button className="btn btn-primary" onClick={updateProfileImage}>
                        Update Image
                    </button>
                </div>
            </div>

            <div className="section">
                <h2>Search Users</h2>

                <input
                    className="input"
                    type="text"
                    placeholder="Search users (min 3 chars)"
                    value={searchQuery}
                    onChange={(e) => searchUsers(e.target.value)}
                />

                <div style={{ marginTop: "20px" }}>
                    {searchResults.map((u) => (
                        <div className="search-result" key={u.id}>
                            <div>
                                <strong>{u.username}</strong>
                                {u.followedByMe && (
                                    <span className="following-badge">(Following)</span>
                                )}
                            </div>

                            {u.followedByMe ? (
                                <button className="btn btn-danger" onClick={() => unfollowUser(u.id)}>
                                    Unfollow
                                </button>
                            ) : (
                                <button className="btn btn-success" onClick={() => followUser(u.id)}>
                                    Follow
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="section">
                <h2>Create Post</h2>

                <textarea
                    className="textarea"
                    rows="4"
                    maxLength="500"
                    placeholder="Write a post..."
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                />
                <div className="counter-text">{newPostContent.length}/500</div>
                <button className="btn btn-primary" onClick={createPost}>
                    Publish Post
                </button>
            </div>

            <div className="section">
                <h2>My Posts</h2>

                {myPosts.length === 0 ? (
                    <p className="empty-state">No posts yet</p>
                ) : (
                    myPosts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onLike={likePost}
                            onUnlike={unlikePost}
                            onDelete={deletePost}
                        />
                    ))
                )}
            </div>

            <div className="section">
                <h2>Feed</h2>

                {feedPosts.length === 0 ? (
                    <p className="empty-state">No posts in feed</p>
                ) : (
                    feedPosts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onLike={likePost}
                            onUnlike={unlikePost}
                            onDelete={deletePost}
                        />
                    ))
                )}
            </div>

            {message && <div className="message">{message}</div>}
        </div>
    );
}

export default DashboardPage;