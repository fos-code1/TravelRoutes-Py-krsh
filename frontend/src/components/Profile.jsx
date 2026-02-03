// src/components/Profile.jsx
import React, { useState, useEffect, useRef } from 'react'; //добавили useRef - для работы с элементами DOM (попапы - это элементы поверх основного контента)
import api from '../services/api';
import '../components/style/style.css';



const avatars = import.meta.glob('../assets/avatars/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default'
});

const defaultAvatars = Object.values(avatars);

const API_URL = api.defaults.baseURL;
const BACKEND_URL = api.defaults.baseURL.replace("/api", "");


const Profile = ({ currentUser, onProfileUpdated }) => {
  const [profile, setProfile] = useState(currentUser || null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    avatar: null,
    bio: '',
    birth_date: null,
    language: 'ru',
    theme: 'light',
    birth_date_hidden: false,
    anonymous_mode: false,
    phone_number: '',
    phone_hidden: false,
    
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [showAvatarChoice, setShowAvatarChoice] = useState(false); // состояние для отображения выбора аватарок
  const avatar = useRef(null); // реф для текущего аватара
  const popUp = useRef(null); // реф для попапа выбора аватарок

  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const fetchProfileAndPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      const profileRes = await api.get('/auth/me/');
      const profileData = profileRes.data;

      setProfile(profileData);
      setFormData({
        username: profileData.username || '',
        email: profileData.email || '',
        avatar: null,
        bio: profileData.bio || '',
        birth_date: profileData.birth_date || '',
        phone_number: profileData.phone_number || '',
        phone_hidden: profileData.phone_hidden || false,
        language: profileData.language || 'ru',
        theme: profileData.theme || 'light',
        birth_date_hidden: profileData.birth_date_hidden || false,
        anonymous_mode: profileData.anonymous_mode || false,
      });

      setAvatarPreview(
        profileData.avatar
          ? profileData.avatar.startsWith("http")
            ? profileData.avatar
            : `${BACKEND_URL}${profileData.avatar}`
          : null
      );
    } catch (err) {
      console.error('Ошибка загрузки профиля:', err);
      setError('Не удалось загрузить профиль. Проверьте подключение.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Если currentUser есть, сразу подставляем, но подгружаем с сервера актуальные данные
    fetchProfileAndPosts();
     document.addEventListener('click', handleClickOutside);

  return () => {
    document.removeEventListener('click', handleClickOutside);
  };
  }, [currentUser]);

const handleCheckboxChange = (e) => {
  const {name, checked} = e.target;
  setFormData(prev => ({...prev,[name]: checked}));
}


const toggleAvatarPopup = () => setShowAvatarChoice(prev => !prev);

const handleSelectDefaultAvatar = async (avatarUrl) => {
  try {
  setAvatarPreview(avatarUrl);

    // Скачиваем аватарку и превращаем в File для FormData
    const response = await fetch(avatarUrl);
    const blob = await response.blob();
    const fileName = avatarUrl.split('/').pop();
    const file = new File([blob], fileName, { type: blob.type });

    // Сохраняем файл в formData
    setFormData(prev => ({ ...prev, avatar: file }));

    // Обновляем локальный профиль для мгновенного отображения
    setProfile(prev => ({ ...prev, avatar: avatarUrl }));

    // Закрываем попап
    setShowAvatarChoice(false);
  } catch (err) {
    console.error('Ошибка при смене аватара', err);
  }
 
};

const handleClickOutside = (e) => {
    if (
      popUp.current &&
      !popUp.current.contains(e.target) &&
      avatar.current &&
      !avatar.current.contains(e.target)
    ) {
      setShowAvatarChoice(false);
    }
  };
  

const handleSelectChange = (e) => {
  const {name,value} = e.target;
  setFormData(prev => ({...prev, [name]:value}));
}


const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение');
      return;
    }
    
    setFormData((prev) => ({ ...prev, avatar: file }));
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  }
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

  try {
    const updateData = new FormData();

    updateData.append('username', formData.username);
    updateData.append('email', formData.email);
    updateData.append('bio', formData.bio);
    updateData.append('birth_date', formData.birth_date);
    updateData.append('language', formData.language);
    updateData.append('theme', formData.theme);
    updateData.append('birth_date_hidden', formData.birth_date_hidden ? 'true' : 'false');
    updateData.append('anonymous_mode', formData.anonymous_mode ? 'true' : 'false');
    updateData.append('phone_number', formData.phone_number);
    updateData.append('phone_hidden', formData.phone_hidden ? 'true' : 'false');

    if (formData.avatar instanceof File) {
  // Загружаем файл
  updateData.append('avatar', formData.avatar);
} else if (formData.avatar) {
  // Дефолтный аватар (имя файла)
  updateData.append('avatar', formData.avatar);
}

    const res = await api.patch('/auth/me/', updateData, 
      {headers: {
        'Content-Type': 'multipart/form-data', 
      },
    });
    
    setProfile(res.data);

    setAvatarPreview(
      res.data.avatar
        ? res.data.avatar.startsWith('http')
          ? res.data.avatar
          : `${BACKEND_URL}${res.data.avatar}`
        : null
    );

    setEditing(false);
    onProfileUpdated(res.data);
    alert('Профиль успешно обновлен!');
  } catch (err) {
    console.error('Ошибка:', err);
    setError('Не удалось сохранить изменения');
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loader">Загрузка профиля...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="profile-error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <style jsx>{`
        .profile-page {
          max-width: 800px;
          margin: 2rem auto;
          padding: 0 1rem;
          font-family: 'Segoe UI', Roboto, sans-serif;
        }

        .profile-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .profile-header h2 {
          color: #cfd2adff;
          margin: 0 0 1rem;
          font-size: 1.8rem;
        }

        .profile-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          padding: 2rem;
          margin-bottom: 2rem;
        }

        .profile-avatar-container {
        
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .profile-avatar {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          object-fit: cover;
          border: 4px solid #e0e0e0;
          background: #f5f5f5;
          display: inline-block;
        }

        .profile-placeholder-avatar {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          color: #999;
          margin: 0 auto 1rem;
        }

        .profile-info {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .profile-info p {
          margin: 0.4rem 0;
          font-size: 1.1rem;
          color: #444;
        }

        .profile-info strong {
          color: #333;
          font-weight: 600;
        }

        .profile-actions {
          text-align: center;
        }

        .profile-btn {
          background: #4caf50;
          color: white;
          border: none;
          padding: 0.6rem 1.4rem;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }

        .profile-btn:hover {
          background: #43a047;
        }

        /* Форма редактирования */
        .edit-form .form-group {
          margin-bottom: 1.2rem;
           position: relative;
        }

        .edit-form label {
          display: block;
          margin-bottom: 0.4rem;
          font-weight: 600;
          color: #555;
        }

        .edit-form input[type='text'],
        .edit-form input[type='email'] {
          width: 100%;
          padding: 0.7rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
        }

        .edit-form input[type='file'] {
          margin-top: 0.5rem;

        }

        .avatar-preview {
          width: 150px;
          height: 150px;
          border-radius: 50%;
          object-fit: cover;
          margin-top: 0.5rem;
          border: 2px solid #eee;
        }
        .avatar-preview:hover{
          transform: scale(1.05);
          cursor:pointer;
          transition: transform 0.2s;
        }
        .avatar-preview-container {
          position: relative; /* чтобы попап позиционировался относительно этого блока */
          display: inline-block;
        }
        .edit-actions {
          display: flex;
          gap: 0.8rem;
          margin-top: 1rem;
        }

        .edit-actions button {
          flex: 1;
          padding: 0.6rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .edit-save {
          background: #4caf50;
          color: white;
        }

        .edit-cancel {
          background: #f5f5f5;
          color: #555;
          border: 1px solid #ddd;
        }

        .edit-save:hover {
          background: #43a047;
        }

        .edit-cancel:hover {
          background: #e0e0e0;
        }

        /* Посты */
        .posts-section h3 {
          margin: 2rem 0 1rem;
          color: #f0ffed83;
          text-align: center;
        }

        .no-posts {
          text-align: center;
          color: #777;
          font-style: italic;
        }

        /* Общие состояния */
        .profile-loader,
        .profile-error-message {
          text-align: center;
          padding: 2rem;
          font-size: 1.1rem;
          color: #555;
        }

        .profile-error-message {
          color: #d32f2f;
        }

        @media (max-width: 600px) {
          .profile-card {
            padding: 1.5rem;
          }

          .profile-avatar,
          .profile-placeholder-avatar {
            width: 100px;
            height: 100px;
          }

          .edit-actions {
            flex-direction: column;
          }
        }
        .input-bio {
          height: 80px;          /* увеличиваем высоту под несколько строк */
          padding: 0.6rem;
          border-radius: 8px;
          border: 1px solid #ddd;
          font-size: 1rem;
          width: 100%;
          box-sizing: border-box;
          resize: none;          /* запрещаем пользователю растягивать поле */
          overflow-y: auto;      /* добавляем вертикальный скролл, если текста больше */
        }

        .avatar-popup {
          position: absolute;
          top: 30px;
          left: 160px; 
          background: #fff0e7dc;
          border: 1px solid #ddd;
          border-radius: 12px;
          padding: 0.5rem;
          display: flex;
          gap: 0.5rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 50;
          flex-wrap: wrap;
          width: 76%;
          max-height: 150px;   /* ограничиваем высоту */
          overflow-y: auto;
          opacity: 0;
          transform: translateX(-10px) scale(0.95);
          pointer-events: none;
          transition:
            opacity 0.18s ease,
            transform 0.18s cubic-bezier(.2,.8,.2,1);
        }
        .avatar-popup.open {
          opacity: 1;
          transform: translateX(0) scale(1);
          pointer-events: auto;
        }


        .avatar-option {
          flex: 0 0 50px; 
          width: 50px;
          height: 50px;
          border-radius: 50%;
          object-fit: cover;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .avatar-option:hover {
          transform: scale(1.1);
          border: 1px solid #bdbdbd;
        }
        .input-btn {

        
        }
      `}</style>

      <div className="profile-header">
        <h2>Мой профиль</h2>
      </div>

      <div className="profile-card">
        {editing ? (
          <form className="edit-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Аватар</label>
              <div className="avatar-preview-container">
              {avatarPreview ? (
                <img src={avatarPreview} 
                alt="Предпросмотр аватара" 
                className="avatar-preview"  
                ref={avatar} 
                onClick={toggleAvatarPopup}/>
              ) : profile?.avatar ? (
                <img
                  src={
                    profile.avatar.startsWith("http")
                      ? profile.avatar
                      : `${BACKEND_URL}${profile.avatar}`
                  }
                  alt="Аватар"
                  className="avatar-preview"
                />
              ) : (
                <div className="profile-placeholder-avatar">{(profile?.username?.[0] || 'U').toUpperCase()}</div>
              )}
              <input 
              className='input-btn'
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} />
            </div>
                <div 
                  ref={popUp}
                  className={`avatar-popup ${showAvatarChoice ? "open" : ""}`}>
                  {defaultAvatars.map((av, index) => (
                    <img
                      key={index}
                      src={av}
                      loading="lazy"
                      className="avatar-option"
                      alt={`Аватар ${index + 1}`}
                      onClick={() => handleSelectDefaultAvatar(av)}
                    />
                  ))}
                </div>
            </div>
            <div className="form-group">
              <label>Имя пользователя</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>О себе</label>
              <textarea
                type="text"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                placeholder="Расскажите о себе"
                className="input-bio"
              />
            </div>

            <div className="form-group">
              <label>Дата рождения</label>
              <input
                type="date"
                name="birth_date"
                value={formData.birth_date || ''}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Номер телефона</label>
              <input
                type="text"
                name="phone_number"
                value={formData.phone_number || ''}
                onChange={handleInputChange}
              />
            </div>

            <div className="edit-actions">
              <button type="submit" className="edit-save" disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
              <button
                type="button"
                className="edit-cancel"
                onClick={() => setEditing(false)}
              >
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-avatar-container">
            {profile?.avatar ? (
            <img
              src={
                  profile.avatar.startsWith("http")
                  ? profile.avatar
                  : `${BACKEND_URL}${profile.avatar}`
              }
              alt="Аватар"
              className="profile-avatar"
            />
              ) : (
            <div className="profile-placeholder-avatar">
              {(profile?.username?.[0] || 'U').toUpperCase()}
            </div>
            )}
          </div>
            <div className="profile-info">
              <p>
                <strong>Имя пользователя:</strong> {profile?.username || '—'}
              </p>
              <p>
                <strong>Email:</strong> {profile?.email || '—'}
              </p>
              <p>
                <strong>О себе:</strong> {profile?.bio || '—'}
              </p>
              <p>
                <strong>Номер телефона:</strong> {profile?.phone_number || '—'}
              </p>
              <p>
                <strong>Дата рождения: </strong> 
                {profile?.birth_date
                ? new Date(profile.birth_date).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
            
            <div className="profile-actions">
              <button className="profile-btn" onClick={() => setEditing(true)}>
                Редактировать профиль
              </button>
            </div>

            <div className= 'form-group'>
              <label>Язык интерфейса</label>
              <select
                name = 'language'
                value = {formData.language}
                onChange={handleSelectChange}
                className= 'form-control'
                >
                  <option value = 'ru'>Русский</option>
                  <option value = 'en'>English</option>
              </select>
            </div>

            <div className= 'form-group'>
              <label>Тема</label>
              <select
                name = 'theme'
                value = {formData.theme}
                onChange={handleSelectChange}
                className= 'form-control'
                >
                  <option value = 'light'>Светлая</option>
                  <option value = 'dark'>Темная</option>
              </select>
            </div>

            <div className= 'form-group'>
              <label>
              <input
                type = 'checkbox'
                name = 'birth_date_hidden'
                checked = {formData.birth_date_hidden}
                onChange={handleCheckboxChange}
                />
                Скрыть дату рождения в профиле
                </label>
            </div>

            <div className= 'form-group'>
              <label>
              <input
                type = 'checkbox'
                name = 'anonymous_mode'
                checked = {formData.anonymous_mode}
                onChange={handleCheckboxChange}
                />
                Анонимный режим
                </label>
            </div>
            <div className= 'form-group'>
              <label>
              <input
                type = 'checkbox'
                name = 'phone_hidden'
                checked = {formData.phone_hidden}
                onChange={handleCheckboxChange}
                />
                Скрыть номер телефона
                </label>
            </div>
          </>
        )}
      </div>
        
      <div className="posts-section">
        <h3>Мои путешествия</h3>
        {loadingPosts ? (
          <p className="no-posts">Загрузка постов...</p>
        ) : userPosts.length > 0 ? (
          <p className="no-posts">У вас пока нет опубликованных маршрутов.</p>
        ) : (
          <p className="no-posts">У вас пока нет опубликованных маршрутов.</p>
        )}
      </div>
    </div>
  );
};
export default Profile;