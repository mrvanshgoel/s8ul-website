import { ArrowUpRight, Play } from 'lucide-react';
import { fullLengthVideos, safeUrl, usePublicApi, videoDate, videoDuration } from './liveApi';
import type { S8ulVideo } from './liveApi';
import './home-videos.css';

const channel = 'https://www.youtube.com/@S8ULGG';

export default function HomeVideos() {
  const { data, state } = usePublicApi<{ videos: S8ulVideo[] }>('/api/s8ul-videos', 300000);
  const videos = Array.isArray(data?.videos) ? fullLengthVideos(data.videos) : [];
  return <section className="home-videos section-wrap" aria-labelledby="home-videos-heading">
    <div className="home-videos-heading">
      <div>
        <p className="eyebrow"><span /> S8UL ON YOUTUBE</p>
        <h2 id="home-videos-heading">Latest S8UL <span>videos.</span></h2>
      </div>
      <a className="home-videos-channel" href={channel} target="_blank" rel="noopener noreferrer">
        View All Videos <ArrowUpRight size={17} />
      </a>
    </div>
    {state === 'error' && !!videos.length && <p role="status">Showing the last loaded videos. Refresh will retry automatically.</p>}
    {videos.length ? <div className="home-videos-grid">{videos.map(video => {
      const date = videoDate(video.publishedAt);
      return <a className="home-video-card" key={video.videoId}
        href={'https://www.youtube.com/watch?v=' + video.videoId} target="_blank" rel="noopener noreferrer">
        <div className="home-video-thumbnail">
          <img src={safeUrl(video.thumbnail) || 'https://i.ytimg.com/vi/' + video.videoId + '/hqdefault.jpg'} alt="" loading="lazy" />
          <time className="video-duration">{videoDuration(video.durationSeconds)}</time>
          <span><Play size={18} fill="currentColor" /></span>
        </div>
        <div className="home-video-copy">
          <small>S8UL · YouTube{date ? ' · ' + date : ''}</small>
          <h3>{video.title}</h3>
        </div>
      </a>;
    })}</div> : <p className="home-videos-status" role="status">
      {state === 'loading' ? 'Loading the latest uploads…' : state === 'ready' ? 'No full-length S8UL videos are available right now.' : 'Latest uploads are temporarily unavailable. Visit the channel to see its videos.'}
    </p>}
  </section>;
}
