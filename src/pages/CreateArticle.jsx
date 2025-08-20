import React, {useState} from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function CreateArticle() {
  const [title,setTitle] = useState('');
  const [content,setContent] = useState('');
  const [error,setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const resp = await api.post('articles/', { title, content });
      navigate('/articles');
    } catch (err) {
      setError('Gagal membuat artikel. Pastikan login.');
    }
  }

  return (
    <div>
      <h2>Create Article</h2>
      {error && <p style={{color:'red'}}>{error}</p>}
      <form onSubmit={submit}>
        <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea placeholder="content" value={content} onChange={e=>setContent(e.target.value)} />
        <button type="submit">Create</button>
      </form>
    </div>
  );
}
