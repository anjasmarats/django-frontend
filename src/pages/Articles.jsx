import React, {useEffect, useState} from 'react';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('articles/')
      .then(res => { if(mounted) setArticles(res.data.results || res.data); })
      .catch(err => console.error(err))
      .finally(() => { if(mounted) setLoading(false) });
    return () => { mounted = false; }
  }, []);

  if (loading) return <div>Loading...</div>;
  return (
    <div>
      <h2>Articles</h2>
      <Link to="/create">Create Article</Link>
      <ul>
        {articles.map(a => (
          <li key={a.id}>
            <h3>{a.title}</h3>
            <p>{a.content.slice(0,200)}...</p>
            <small>By {a.author?.username} • {new Date(a.created_at).toLocaleString()}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
