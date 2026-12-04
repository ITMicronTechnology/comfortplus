import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

export default function AnnouncementBar() {
  const { announcement } = useSite().content;
  if (!announcement.enabled || !announcement.text.trim()) return null;
  const external = /^https?:\/\//.test(announcement.link);

  return (
    <div className="announce-bar">
      <div className="wrap">
        <span>{announcement.text}</span>
        {announcement.link && announcement.linkLabel && (
          external ? (
            <a href={announcement.link} target="_blank" rel="noopener noreferrer">{announcement.linkLabel} →</a>
          ) : (
            <Link to={announcement.link}>{announcement.linkLabel} →</Link>
          )
        )}
      </div>
    </div>
  );
}
