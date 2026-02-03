// src/components/Feed.jsx
import React, { useState, useEffect } from "react";
import api from '../services/api';
import '../components/style/style.css'; 
import Profile from "./Profile";


const API_URL = api.defaults.baseURL;
const BACKEND_URL = api.defaults.baseURL.replace("/api", "");

const Feed = ({ currentUser }) => {
  if (!currentUser) return null;
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    images: [],
    comments: [],
  });
  const [imagePreview, setImagePreview] = useState([]);
  const [comments, setComments] = useState({}); // для хранения всех комментариев по постам
  const [newComment, setNewComment] = useState({}); // для хранения новых комментариев по постам
  const [showComments, setShowComments] = useState({}); // для управления отображением комментариев по постам



  // ДОБАВЛЕНО: функция для отправки нового комментария
  const handleCommentSubmit = async (postId) => {
    try {
      const response = await api.post(`/posts/${postId}/comments/`, { content: newComment[postId] });
      setComments((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), response.data],
      }));
      setNewComment((prev) => ({ ...prev, [postId]: '' }));
    }
    catch (err) {
      alert(`Ошибка при добавлении комментария для поста`, err);
    }
  };

  const toggleComments = (postId) => {
    setShowComments((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  }

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await api.get('/posts/');
        const data = Array.isArray(response.data) ? response.data : response.data.results || [];
        const commentMap = {};
        data.forEach(post => {
          commentMap[post.id] = post.comments || [];
        });
        setComments(commentMap);        
        setPosts(data);
        setError(null);
      } catch (err) {
        console.error('Ошибка при загрузке постов', err);
        setError('Не удалось загрузить посты');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [currentUser]);

  const handleInputChange = (e) => { 
    const { name, value } = e.target;
    setNewPost((prev) => ({ ...prev, [name]: value }));
  };


  // ИЗМЕНЕНО, ДОБАВЛЕН ЛИМИТ ПО ДОБАВЛЕНИЮ ФОТО, УНИКАЛЬНОСТЬ ФАЙЛОВ, КНОПКА УДАЛЕНИЯ, НОВЫЕ ФОТО НЕ ЗАМЕЩАЮТ УЖЕ ДОБАВЛЕННЫЕ
  const handleImageChange = (e) => { 
  const MAX_IMAGES = 10; // максимальное количество изображений на пост
  const files = Array.from(e.target.files); // преобразуем FileList в массив
  const existingFiles = newPost.images || []; // получаем уже добавленные файлы
    if (existingFiles.length + files.length > MAX_IMAGES) {
      setError(`Вы можете загрузить не более ${MAX_IMAGES} изображений на пост.`);
      e.target.value = null;
    }
  const existingPreviews = imagePreview || []; // получаем уже созданные превью
  const uniqueFiles = files.filter(file => // фильтруем только новые файлы
    !existingFiles.some(existing => // сравниваем по имени, размеру и дате изменения
      existing.name === file.name && 
      existing.size === file.size &&
      existing.lastModified === file.lastModified
    )
  );
  if (uniqueFiles.length === 0) { 
    e.target.value = null;
    return;
  }
  const availableSlots = MAX_IMAGES - existingFiles.length; // сколько ещё можно добавить файлов
  const filesToAdd = uniqueFiles.slice(0, availableSlots); // берём только доступное количество файлов
  // создаём превью только для новых файлов
  const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));
  // добавляем файлы
  setNewPost(prev => ({
    ...prev,
    images: [...prev.images, ...filesToAdd]
  }));
  // добавляем превью
  setImagePreview(prev => [...prev, ...newPreviews]);
  // чтобы можно было выбрать тот же файл повторно
  e.target.value = null;
};


// УДАЛЕНИЕ ФОТО ИЗ СОСТАВА НОВОГО ПОСТА
const removeImage = (index) => {
  setNewPost(prev => {
    const updated = [...prev.images];
    updated.splice(index, 1);
    return { ...prev, images: updated };
  });

  setImagePreview(prev => {
    const updated = [...prev];
    URL.revokeObjectURL(updated[index]); 
    updated.splice(index, 1);
    return updated;
  });
};

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.content.trim()) return;

    setCreating(true);
    const formData = new FormData();
    formData.append('title', newPost.title);
    formData.append('content', newPost.content);
    newPost.images.forEach(file => {
      formData.append('images', file); 
    });

    try {
      const response = await api.post('/posts/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPosts((prev) => [response.data, ...prev]);
      setNewPost({ title: '', content: '', images: [] });
      setImagePreview([]);
      setError(null);
    } catch (err) {
      alert('Не удалось опубликовать пост. Проверьте данные');
      console.error('Ошибка публикации', err);
    } finally {
      setCreating(false);
    }
  };

  

  if (loading) {
    return (
      <div className="feed-page">
        <div className="feed-loading">Загрузка ленты...</div>
      </div>
    );
  }

  return (
    <div className="feed-page">
      <style jsx>{`
        .feed-page {
          max-width: 70%;
          min-width: 900px;
          margin: 0 auto;
          padding: 0 1rem;
          font-family: 'Segoe UI', Roboto, sans-serif;
        }

        .feed-header {
        max-width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 2rem 0 1.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #eee;
        }

        .feed-header h2 {
          margin: 0;
          color: #333;
          font-size: 1.8rem;
        }

        /* Форма создания поста */
        .create-post-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          padding: 1.5rem;
          margin-bottom: 2rem;
        }

        .create-post-header {
          display: flex;
          align-items: center;
          margin-bottom: 1.2rem;
        }

        

        .author-name {
          font-weight: 600;
          color: #333;
        }

        .create-post-header h3 {
          margin: 0;
          font-size: 1.2rem;
          color: #444;
        }

        .form-group {
          margin-bottom: 1.2rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.4rem;
          font-weight: 600;
          color: #555;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 0.7rem;
          border: 1px solid #ddd;
          border-radius: 10px;
          font-size: 1rem;
          transition: border-color 0.2s;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #4caf50;
        }

        .form-group textarea {
          min-height: 100px;
          resize: vertical;
        }

        .image-preview-container {
          position: relative;
          margin-top: 0.5rem;
          position: relative;
          display: inline-block;
          margin-right: 0.5rem;
        }

        .remove-image-btn {
            position: absolute;
            top: 0px;
            right: 4px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            border: none;
            background: rgba(0, 0, 0, 0.6); /* полупрозрачный фон */
            color: white;
            font-size: 16px;
            font-weight: initial;
            cursor: pointer;
            line-height: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
        }
        .remove-image-btn span {
            position: relative;
            top: -2px; /* поднимаем крестик */
        }

        .image-preview {
          width: 100px;
          max-height: 100px;
          display: inline-block;
          margin-right: 0.5rem;
          margin-bottom: 0.5rem;
          border-radius: 12px;
          object-fit: cover;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }

        .post-actions {
          display: flex;
          justify-content: flex-end;
        }

        .post-btn {
          background: #4caf50;
          color: white;
          border: none;
          padding: 0.65rem 1.4rem;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
        }

        .post-btn:hover:not(:disabled) {
          background: #43a047;
        }

        .post-btn:active:not(:disabled) {
          transform: translateY(1px);
        }

        .post-btn:disabled {
          background: #cccccc;
          cursor: not-allowed;
        }

        /* Стили постов (без изменений, но добавлены отступы) */
        .post-list {
          width: auto;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .post {
          background: white;
          border-radius: 16px;
          padding: 1.5rem;
          margin-bottom: 0.5rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-left: 4px solid #4caf50;
        }

        .post-header {
          display: flex;
          align-items: center;
          margin-bottom: 0.8rem;
        }

        .author-avatar{
        width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #555;
          margin-right: 0.8rem;
          overflow: hidden;
          }

        .author-avatar img {
          width: 100%;
          height: 100%;
      }
        .post-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #555;
          margin-right: 0.8rem;
          overflow: hidden;
          
        }
        .post-avatar img {
          max-width: 100%;
          max-height: 100%;
          width: 100%;
          height: 100%;
          object-fit: cover;
          background: #e0e0e0;
          object-position: center;
        }

        .post-author {
          font-weight: 600;
          color: #333;
        }

        .post-date {
          color: #888;
          font-size: 0.85rem;
          margin-left: auto;
        }

        .post-title {
          font-size: 1.3rem;
          margin: 0.3rem 0;
          color: #222;
        }

        .post-content {
          color: #555;
          line-height: 1.5;
          white-space: pre-wrap;
          margin: 0.8rem 0;
        }

        .post-images-container {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .top-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.5rem;
        }
        
        .bottom-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
          gap: 0.5rem;
        }
        .top-image {
          height: 400px;
          overflow: hidden;
        }

        .top-row.single {
          grid-template-columns: 1fr;
        }

        .top-row.single .top-image {
          height: 500px;        /* фиксированная рамка */
          max-height: 60vh;    /* но не выше экрана */
          background: #f5f5f5; /* аккуратный фон по краям */
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          overflow: hidden;
        }

        .top-row.single .post-image {
          width: 100%;
          height: 100%;
          object-fit: contain;   /* ключевая строка */
          background: #f5f5f5;
        }

        .bottom-image {
          height: 200px;
        }

        .post-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 12px;
          margin-top: 1rem;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }
        
        .feed-error {
          color: #d32f2f;
          text-align: center;
          padding: 1rem;
        }

        .feed-loading {
          text-align: center;
          padding: 2rem;
          font-size: 1.1rem;
          color: #555;
        }

        .feed-empty {
          text-align: center;
          color: #777;
          font-style: italic;
          padding: 2rem;
        }

        @media (max-width: 600px) {
          .feed-header h2 {
            font-size: 1.5rem;
          }

          .create-post-card,
          .post {
            padding: 1.2rem;
          }
        }
        
        .remove-image-btn:hover {
          background: rgba(0,0,0,0.8);
        }
        
        .comments-header {
          font-weight: 600;
          font-size: 1rem;
          color: #333;
          margin: 1rem 0 0.5rem 0;
          position: relative;
          display: flex;
          align-items: center;
        }

        .comments-header::before {
          content: "";
          flex-grow: 1;
          height: 1px;
          background: #ccc;
          margin-right: 0.5rem;
        }

        .comments-header::after {
          content: "";
          flex-grow: 1;
          height: 1px;
          background: #ccc;
          margin-left: 0.5rem;
        }

        .comments-section {
        margin-top: 1rem;
        padding-top: 0.5rem;
        border-top: 1px solid #eee;
      }

        /* Один комментарий */
        .comment {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.8rem;
          align-items: flex-start;
        }

        /* Аватар автора */
        .comment-avatar img {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
          background: #e0e0e0;
          flex-shrink: 0;
        }

        /* Контент комментария */
        .comment-content {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        /* Шапка комментария: имя и дата */
        .comment-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.1rem;
        }

       
        .comment-author {
          font-weight: 600;
          color: #222; 
          margin-right: 0.5rem;
        }

        
        .comment-date {
          font-size: 0.75rem;
          color: #888; 
          white-space: nowrap;
          margin-left: auto;
        }

        
        .comment-text {
          color: #141313d3; 
          line-height: 1.4;
          margin: 0;
          flex: 1;  
          word-break: break-word; 
        }

        
        .comment-form {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.5rem;
          flex-wrap: wrap;
        }

        .comment-form input {
          flex: 1 1 auto;
          padding: 0.4rem 0.6rem;
          display: block;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 0.9rem;
        }

        .comment-form button {
          padding: 0.4rem 0.8rem;
          border: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background-color: #4caf50;
          color: white;
          font-size: 0.9rem;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s;
          max-width: 100%;             
          flex-shrink: 1;              
          box-sizing: border-box; 
        }

        .comment-form button:hover {
          background-color: #43a047;
        }

        .no-comments {
          text-align: center;
          color: #777;
          font-style: italic;
        }

        .toggle-comments-btn {
          background: none;
          border: none;
          color: #4caf50;
          cursor: pointer;
          font-weight: 600;
          margin: 0.3rem auto;
          padding: 0;
          display: block;     
        }
        .toggle-comments-btn:hover {
          text-decoration: underline;
        }
      `}</style>
  
      <div className="feed-header">
        <h2>Лента путешествий</h2>
        {posts.length > 0 && <span>{posts.length} постов</span>}
      </div>
      {currentUser && (
        <div className="create-post-card">
          <div className="create-post-header">
            <div className="author-avatar">
              {currentUser.avatar ? (
              <img
                  src={currentUser.avatar.startsWith('http') 
                  ? currentUser.avatar 
                  : `${BACKEND_URL}${currentUser.avatar}`}
                  alt={currentUser.username}   
              />
                ) : (
              (currentUser.username?.[0] || 'U').toUpperCase()
                )}
            </div>
            <div className="author-name">{currentUser.username || 'Пользователь'}</div>
          </div>
          <form onSubmit={handleSubmitPost}>
            <div className="form-group">
              <label htmlFor="title">Название маршрута</label>
              <input
                id="title"
                name="title"
                type="text"
                value={newPost.title}
                onChange={handleInputChange}
                placeholder="Например: «Путешествие по Байкалу»"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="content">Расскажите подробнее</label>
              <textarea
                id="content"
                name="content"
                value={newPost.content}
                onChange={handleInputChange}
                placeholder="Опишите маршрут, впечатления, рекомендации..."
                required
              />
            </div>
            <div className="form-group">
              <label>Фото путешествия</label>
              <input 
                id="image"
                name="image"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
              />
              {imagePreview.map((src, idx) => (
                <div className="image-preview-container">
                  <img key={idx} src={src} 
                  alt={`Предпросмотр ${idx+1}`} 
                  className="image-preview" 
                  />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage(idx)}
                  ><span>x</span> 
                  </button>
                  </div>  
                ))}      
              {error && <div className="feed-error">{error}</div>}
            </div>
            <div className="post-actions">
              <label style={{textAlign:'left'}}> </label>
              <button
                type="submit"
                className="post-btn"
                disabled={creating || !newPost.title.trim() || !newPost.content.trim()}
              >
                {creating ? 'Публикация...' : 'Опубликовать'}
              </button>
            </div>
          </form>
        </div>
      )}
      {posts.length === 0 && !loading ? (
        <p className="feed-empty">Пока никто не поделился путешествием</p>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <div key={post.id || post.url} className="post">
              <div className="post-header">
                <div className="post-avatar">
                  {post.author.avatar ? (
                    <img
                      src={post.author.avatar.startsWith('http') 
                        ? post.author.avatar 
                        : `${BACKEND_URL}${post.author.avatar}`}
                    alt={post.author.username}   
                    />
                  ) : (
                    (post.author?.username?.[0] || 'U').toUpperCase()
                  )}
                </div>
                <div className="post-author">{post.author.username || 'Аноним'}</div>
                {post.created_at && (
                  <div className="post-date">
                    {new Date(post.created_at).toLocaleDateString('ru-RU',  { hour: '2-digit', minute: '2-digit' })}
                  </div>
                )}
              </div>
              <h3 className="post-title">{post.title}</h3>
              <div className="post-content">{post.content}</div>
              <div className="post-images-container">
              <div className={`top-row ${post.images.length === 1 ? "single" : ""}`}>
                {post.images.slice(0, 2).map((img) => (
                  <img
                    key={img.id}
                    src={img.image.startsWith('http') ? img.image : `${BACKEND_URL}${img.image}`}
                    alt={post.title}
                    className="post-image top-image"
                  />
                ))}
              </div>
              {post.images.length > 2 && (
                <div className="bottom-row">
                  {post.images.slice(2).map((img) => (
                    <img
                      key={img.id}
                      src={img.image.startsWith('http') ? img.image : `${BACKEND_URL}${img.image}`}
                      alt={post.title}
                      className="post-image bottom-image"
                    />
                  ))} 
                </div>
              )}
              <div className="comments-header">Комментарии</div>
          </div>
                    {(comments[post.id]?.length === 0) && !loading && (
                      <p className="no-comments">Пока нет комментариев. Будьте первым!</p>
                    )}
                    {comments[post.id]?.length > 2 && (
                                  <button
                                    className="toggle-comments-btn"
                                    onClick={() => toggleComments(post.id)}
                                  >
                                    {showComments[post.id] ? 'Скрыть комментарии' : 'Показать все комментарии'}
                                  </button>
                                )}
            <div className="comments-section">
                {/* Существующие комментарии */}
                {(comments[post.id] || [])
                .slice(0, showComments[post.id] ? comments[post.id].length : 2)
                .map(comment => (
                  <div key={comment.id} className="comment">
                    <div className="comment-author">{comment.author.username}</div>
                    <div className="comment-avatar">
                      {comment.author.avatar ? (
                        <img
                          src={comment.author.avatar.startsWith('http')
                            ? comment.author.avatar
                            : `${BACKEND_URL}${comment.author.avatar}`}
                          alt={comment.author.username}
                        />
                      ) : (
                        (comment.author.username?.[0] || 'U').toUpperCase()
                      )}
                    </div>
                   <div className="comment-content">
                    <div className="comment-header">
                      <span className="comment-text">{comment.content}</span>
                      <div className="comment-date">
                        {new Date(comment.created_at).toLocaleDateString('ru-RU', { 
                          hour: '2-digit', minute: '2-digit' 
                        })}
                      
                      </div>
                    </div>
                  </div>
                </div>
              ))}
                {/* Поле для нового комментария */}
                {currentUser && (
                  <div className="comment-form">
                    <input
                      type="text"
                      placeholder="Написать комментарий..."
                      value={newComment[post.id] || ''}
                      onChange={e =>
                        setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))
                      }
                    />
                    <button onClick={() => handleCommentSubmit(post.id)}>Комментировать</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;