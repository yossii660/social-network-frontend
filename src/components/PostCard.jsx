function PostCard({ post, onLike, onUnlike, onDelete }) {
    const defaultImage = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

    return (
        <div className="post-card">
            <div className="post-header">
                <img
                    className="post-image"
                    src={post.profileImageUrl || defaultImage}
                    alt="profile"
                    width="50"
                    height="50"
                    onError={(e) => {
                        e.target.src = defaultImage;
                    }}
                />

                <div>
                    <div><strong>{post.username}</strong></div>
                    <div className="muted">{post.createdAt}</div>
                </div>
            </div>

            <div className="post-content">{post.content}</div>

            <div className="post-actions">
                {post.likedByMe ? (
                    <button className="btn btn-secondary" onClick={() => onUnlike(post.id)}>
                        Unlike
                    </button>
                ) : (
                    <button className="btn btn-primary" onClick={() => onLike(post.id)}>
                        Like
                    </button>
                )}

                <span className="muted">Likes: {post.likesCount}</span>

                {post.ownedByMe && (
                    <button className="btn btn-danger" onClick={() => onDelete(post.id)}>
                        Delete
                    </button>
                )}
            </div>
        </div>
    );
}

export default PostCard;