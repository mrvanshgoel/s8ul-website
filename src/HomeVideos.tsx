import { ArrowUpRight, Play } from 'lucide-react';
import { usePublicApi } from './liveApi';
import './home-videos.css';

type Video = { videoId: string; title: string; publishedAt?: string };
const channel = 'https://www.youtube.com/@S8ULGG';

export default function HomeVideos() {
  const { data, state } = usePublicApi<{ videos: Video[] }>('/api/s8ul-videos', 300000);
  const videos = Array.isArray(data?.videos) ? data.videos.filter(v =>
    v && /^[\w-]{11}$/.test(v.videoId) && typeof v.title === 'string').slice(0, 6) : [];
  return <section className="home-videos section-wrap" aria-labelledby="home-videos-heading">
    <div className="home-videos-heading">
      <div>
        <p className="eyebrow"><span /> S8UL ON YOUTUBE</p>
        <h2 id="home-videos-heading">Latest <span>videos.</span></h2>
      </div>
      <a className="home-videos-channel" href={channel} target="_blank" rel="noopener noreferrer">
        Visit channel <ArrowUpRight size={17} />
      </a>
    </div>
    {videos.length ? <div className="home-videos-grid">{videos.map(video => {
      const date = video.publishedAt ? new Date(video.publishedAt) : null;
      return <a className="home-video-card" key={video.videoId}
        href={'https://www.youtube.com/watch?v=' + video.videoId} target="_blank" rel="noopener noreferrer">
        <div className="home-video-thumbnail">
          <img src={'https://i.ytimg.com/vi/' + video.videoId + '/hqdefault.jpg'} alt="" loading="lazy" />
          <span><Play size={18} fill="currentColor" /></span>
        </div>
        <div className="home-video-copy">
          <small>S8UL · YouTube{date && !Number.isNaN(date.getTime()) ? ' · ' + date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</small>
          <h3>{video.title}</h3>
        </div>
      </a>;
    })}</div> : <p className="home-videos-status" role="status">
      {state === 'loading' ? 'Loading the latest uploads…' : state === 'ready' ? 'No full-length S8UL videos are available right now.' : 'Latest uploads are temporarily unavailable. Visit the channel to see its videos.'}
    </p>}
  </section>;
}
