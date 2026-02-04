import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

type Post = {
  id: number;
  title: string;
  body: string;
};

const fetchPosts = async (): Promise<Post[]> => {
  const res = await axios.get('https://jsonplaceholder.typicode.com/posts');
  return res.data;
};

const ApiExample = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['posts'],
    queryFn: fetchPosts,
  });

  if (isLoading) return <p>Caricamento...</p>;
  if (error) return <p>Errore nel caricamento dati</p>;

  return (
    <div>
      <h2>Chiamata API con React Query</h2>
      <ul>
        {data?.slice(0, 5).map(post => (
          <li key={post.id}>
            <strong>{post.title}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ApiExample;
