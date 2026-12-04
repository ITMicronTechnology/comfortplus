import { motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { trackEvent } from '../utils/analytics';

export default function WhatsAppFloat() {
  const { contact, social } = useSite().content;
  const href = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(social.whatsappGreeting)}`;

  return (
    <motion.a
      className="wa-float"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      onClick={() => trackEvent('whatsapp_click')}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.08, y: -3 }}
      whileTap={{ scale: 0.95 }}
    >
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M5 14a11 11 0 1 1 5.2 9.4L4.5 25a1 1 0 0 1-1.2-1.2l1.6-5.6A10.94 10.94 0 0 1 5 14z"
          stroke="#FFFFFF"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="11" cy="14" r="1.5" fill="#FFFFFF" />
        <circle cx="16" cy="14" r="1.5" fill="#FFFFFF" />
        <circle cx="21" cy="14" r="1.5" fill="#FFFFFF" />
      </svg>
    </motion.a>
  );
}
