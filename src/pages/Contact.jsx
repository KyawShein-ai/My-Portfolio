import { useState, useEffect, useRef, memo } from 'react';
import { Mail, User, MessageSquare, Send, Github, Linkedin, Upload, Image as ImageIcon, ExternalLink, Instagram, Youtube, Pin } from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { supabase } from '../config/supabase';
import { readStoredArray, writeStoredArray } from '../utils/readStoredArray';
import { hideBrokenImage, markCompleteImage, safeImageSrc, showLoadedImage } from '../utils/safeUrl';
import { loadComments, reloadComments } from '../utils/earlyData';

// Custom TikTok Icon
const TikTokIcon = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

const SocialCard = memo(({ icon: Icon, platform, username, href, isPrimary, iconColor }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`glass rounded-xl p-5 hover:bg-white/10 transition-all duration-300 group border ${
      isPrimary 
        ? 'border-emerald-500/50 hover:border-emerald-500 lg:col-span-2' 
        : 'border-rose-500/20 hover:border-rose-500/50'
    }`}
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${
          iconColor === 'linkedin' ? 'bg-blue-500/20' :
          iconColor === 'instagram' ? 'bg-pink-500/20' :
          iconColor === 'youtube' ? 'bg-red-500/20' :
          iconColor === 'github' ? 'bg-gray-500/20' :
          iconColor === 'tiktok' ? 'bg-black/40' : 'bg-purple-500/20'
        }`}>
          <Icon className={`w-6 h-6 ${
            iconColor === 'linkedin' ? 'text-blue-400' :
            iconColor === 'instagram' ? 'text-pink-400' :
            iconColor === 'youtube' ? 'text-red-400' :
            iconColor === 'github' ? 'text-gray-300' :
            iconColor === 'tiktok' ? 'text-white' : 'text-purple-400'
          } group-hover:scale-110 transition-transform`} />
        </div>
        <div>
          <div className="text-white font-semibold text-lg">
            {isPrimary ? "Let's Connect" : platform}
          </div>
          <div className="text-gray-400 text-sm">
            {isPrimary ? 'on LinkedIn' : username}
          </div>
        </div>
      </div>
      <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
    </div>
  </a>
));

SocialCard.displayName = 'SocialCard';

const CommentCard = memo(({ comment, index, isPinned }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: isPinned ? 0 : Math.min(index, 2) * 0.05 }}
    viewport={{ once: true, margin: '80px' }}
    className={`rounded-xl p-6 transition-colors ${
      isPinned 
        ? 'bg-gradient-to-r from-emerald-500/10 via-rose-500/10 to-gold-500/10 border-2 border-emerald-500/30 hover:border-emerald-500/50' 
        : 'glass hover:bg-white/5'
    }`}
  >
    {/* Pinned Header */}
    {isPinned && (
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
        <Pin className="w-4 h-4 text-emerald-400" />
        <span className="text-emerald-400 text-sm font-semibold uppercase tracking-wide">Pinned Comment</span>
      </div>
    )}

    <div className="flex items-start gap-4">
      {/* Profile Photo */}
      <div className="flex-shrink-0">
        {safeImageSrc(comment.Photo) ? (
          <img
            src={safeImageSrc(comment.Photo)}
            alt={comment.Name || 'Comment'}
            className="h-12 w-12 rounded-full border-2 border-emerald-500/30 object-cover"
            width="48"
            height="48"
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            data-reveal=""
            ref={markCompleteImage}
            onLoad={showLoadedImage}
            onError={hideBrokenImage}
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-rose-500 flex items-center justify-center">
            <span className="text-white font-bold text-lg">
              {(comment.Name || '?').charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>
      
      {/* Comment Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <h4 className="text-white font-semibold break-words">{comment.Name}</h4>
          {comment.IsAdmin && (
            <span className="px-2 py-0.5 bg-gradient-to-r from-emerald-500 to-rose-500 rounded text-xs font-bold text-white">
              Admin
            </span>
          )}
          <span className="text-gray-500 text-xs">
            {new Date(comment.created_at).toLocaleDateString()}
          </span>
        </div>
        <p className="text-gray-300 leading-relaxed break-words">{comment.Comment}</p>
      </div>
    </div>
  </motion.div>
));

CommentCard.displayName = 'CommentCard';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHOTO_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    comment: '',
    photo: null,
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comments, setComments] = useState(() => readStoredArray('comments'));
  const [loadingComments, setLoadingComments] = useState(() => readStoredArray('comments').length === 0);
  const submitLock = useRef(false);

  useEffect(() => {
    let active = true;
    loadComments()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) throw error;
        const next = data || [];
        setComments(next);
        writeStoredArray('comments', next);
        setLoadingComments(false);
      })
      .catch((error) => {
        console.error('Error fetching comments:', error);
        if (!active) return;
        const cachedComments = readStoredArray('comments');
        if (cachedComments.length > 0) setComments(cachedComments);
        setLoadingComments(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
      if (file.size > 5 * 1024 * 1024) {
        e.target.value = '';
        Swal.fire({
          title: 'Error!',
          text: 'Photo size must be less than 5MB',
          icon: 'error',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      if (!allowedTypes.has(file.type)) {
        e.target.value = '';
        Swal.fire({
          title: 'Error!',
          text: 'Please upload a JPG, PNG, GIF, or WebP image',
          icon: 'error',
          confirmButtonColor: '#3b82f6',
        });
        return;
      }

      setFormData((prev) => ({ ...prev, photo: file }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.onerror = () => {
        setFormData((prev) => ({ ...prev, photo: null }));
        setPhotoPreview(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLock.current) return;
    const name = formData.name.trim();
    const email = formData.email.trim();
    const comment = formData.comment.trim();
    if (!name || !email || !comment || name.length > 80 || email.length > 254 || comment.length > 2000 || !EMAIL_PATTERN.test(email)) {
      Swal.fire({
        title: 'Error!',
        text: 'Enter a name, a valid email, and a comment under 2000 characters.',
        icon: 'error',
        confirmButtonColor: '#3b82f6',
      });
      return;
    }
    submitLock.current = true;
    setIsSubmitting(true);

    Swal.fire({
      title: 'Posting...',
      text: 'Please wait while we post your comment',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      let photoUrl = null;

      // Upload photo to Supabase Storage if provided (with timeout)
      const photoExtension = formData.photo ? PHOTO_EXTENSIONS[formData.photo.type] : '';
      if (formData.photo && photoExtension) {
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${photoExtension}`;
        const filePath = `comment-photos/${fileName}`;

        let uploadTimer;
        const uploadTimeout = new Promise((_, reject) => {
          uploadTimer = setTimeout(() => reject(new Error('Upload timeout')), 15000);
        });

        try {
          const { error: uploadError } = await Promise.race([
            supabase.storage.from('Portfolio').upload(filePath, formData.photo),
            uploadTimeout
          ]);
          clearTimeout(uploadTimer);

          if (uploadError) {
            console.error('Upload error:', uploadError);
            // Continue without photo if upload fails
          } else {
            // Get public URL
            const { data: urlData } = supabase.storage
              .from('Portfolio')
              .getPublicUrl(filePath);
            photoUrl = urlData.publicUrl;
          }
        } catch (uploadError) {
          clearTimeout(uploadTimer);
          console.error('Upload timeout or error:', uploadError);
          // Continue without photo
        }
      }

      // Insert comment into database (with timeout)
      let insertTimer;
      const insertTimeout = new Promise((_, reject) => {
        insertTimer = setTimeout(() => reject(new Error('Database timeout')), 10000);
      });

      let error;
      try {
        ({ error } = await Promise.race([
          supabase
            .from('comments')
            .insert([
              {
                Name: name,
                Email: email,
                Comment: comment,
                Photo: photoUrl,
              },
            ])
            .select(),
          insertTimeout
        ]));
      } finally {
        clearTimeout(insertTimer);
      }

      if (error) throw error;

      Swal.fire({
        title: 'Success!',
        text: 'Your comment has been posted successfully!',
        icon: 'success',
        confirmButtonColor: '#3b82f6',
        timer: 3000,
      });

      // Reset form
      setFormData({ name: '', email: '', comment: '', photo: null });
      setPhotoPreview(null);
      
      const refreshed = await reloadComments();
      if (!refreshed.error) {
        const next = refreshed.data || [];
        setComments(next);
        writeStoredArray('comments', next);
      }
    } catch (error) {
      console.error('Error posting comment:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Something went wrong. Please try again.',
        icon: 'error',
        confirmButtonColor: '#3b82f6',
      });
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="min-h-screen py-20 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            Get In Touch
          </h2>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-gray-300">
            Leave public feedback below, or reach out directly by email or LinkedIn.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="mb-6 space-y-2 text-sm text-gray-300">
              <p>
                Email:{' '}
                <a
                  href="mailto:kyawshein8844@gmail.com"
                  className="select-text text-white underline decoration-white/30 underline-offset-4 hover:text-emerald-300"
                >
                  kyawshein8844@gmail.com
                </a>
              </p>
              <p>
                LinkedIn:{' '}
                <a
                  href="https://www.linkedin.com/in/kyaw-shein-324598400/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline decoration-white/30 underline-offset-4 hover:text-emerald-300"
                >
                  linkedin.com/in/kyaw-shein-324598400
                </a>
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Field */}
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-white">
                  Name
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    maxLength={80}
                    disabled={isSubmitting}
                    className="w-full p-4 pl-12 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-white">
                  Email
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    maxLength={254}
                    disabled={isSubmitting}
                    className="w-full p-4 pl-12 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Comment Field */}
              <div>
                <label htmlFor="contact-comment" className="mb-2 block text-sm font-medium text-white">
                  Comment
                </label>
                <div className="relative group">
                  <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <textarea
                    id="contact-comment"
                    name="comment"
                    placeholder="Your Comment"
                    value={formData.comment}
                    onChange={handleChange}
                    required
                    maxLength={2000}
                    disabled={isSubmitting}
                    rows="6"
                    className="w-full p-4 pl-12 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-white font-medium mb-3 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-blue-500" />
                  Profile Photo (Optional)
                </label>
                <div className="flex items-center gap-4">
                  <label className="relative cursor-pointer group">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handlePhotoChange}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                    <div className="px-6 py-3 glass rounded-xl hover:bg-white/10 transition-all flex items-center gap-2 border border-blue-500/30 hover:border-blue-500/50">
                      <Upload className="w-5 h-5 text-blue-500" />
                      <span className="text-white">{formData.photo ? 'Change Photo' : 'Choose Photo'}</span>
                    </div>
                  </label>
                  
                  {photoPreview && (
                    <div className="relative">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="h-16 w-16 rounded-full border-2 border-blue-500 object-cover"
                        width="64"
                        height="64"
                        decoding="async"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, photo: null }));
                          setPhotoPreview(null);
                        }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs hover:bg-red-600 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-gray-500 text-sm mt-2">Max size: 5MB • Formats: JPG, PNG, GIF</p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-8 py-4 rounded-xl font-medium text-white transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6, #10B981)',
                  boxShadow: '0 4px 20px rgba(139, 92, 246, 0.3)'
                }}
              >
                <Send className="w-5 h-5" />
                {isSubmitting ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          </motion.div>

          {/* Connect With Me */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                <h3 className="text-2xl font-bold text-white">Connect With Me</h3>
              </div>

              {/* Social Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* LinkedIn - Primary (Full Width) */}
                <SocialCard
                  icon={Linkedin}
                  platform="LinkedIn"
                  username="KYAW SHEIN"
                  href="https://www.linkedin.com/in/kyaw-shein-324598400/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_contact_details%3BtqpIyBWuTtyUZi5x91VNuw%3D%3D"
                  isPrimary={true}
                  iconColor="linkedin"
                />

                {/* Instagram */}
                <SocialCard
                  icon={Instagram}
                  platform="Instagram"
                  username="CODY Shein"
                  href="https://www.instagram.com/codyshein404?igsh=MWFiazQ1OW0wNHM4aw=="
                  isPrimary={false}
                  iconColor="instagram"
                />

                {/* YouTube */}
                <SocialCard
                  icon={Youtube}
                  platform="Youtube"
                  username="Kyaw Shein"
                  href="https://youtube.com/@kyawshein-xp5vk?si=sVznxf717eFRRVx_"
                  isPrimary={false}
                  iconColor="youtube"
                />

                {/* GitHub */}
                <SocialCard
                  icon={Github}
                  platform="Github"
                  username="KyawShein-ai"
                  href="https://github.com/KyawShein-ai"
                  isPrimary={false}
                  iconColor="github"
                />

                {/* TikTok */}
                <SocialCard
                  icon={TikTokIcon}
                  platform="TikTok"
                  username="Kyaw Shein"
                  href="https://www.tiktok.com/@find_error3?_t=ZS-90gsElcDyMi&_r=1"
                  isPrimary={false}
                  iconColor="tiktok"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Comments Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16"
        >
          <h3 className="text-3xl font-bold text-white mb-8 text-center">
            <span className="gradient-text">Community Feedback</span>
          </h3>
          
          {loadingComments ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-blue-500"></div>
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-6">
              {/* Pinned Comment - Full Width */}
              {comments.filter(c => c.Pinned).map((comment) => (
                <CommentCard key={comment.id} comment={comment} index={0} isPinned={true} />
              ))}

              {/* Regular Comments Grid */}
              {comments.some(c => !c.Pinned) && (
                <div
                  className="comments-scroll max-h-[min(28rem,70vh)] overflow-x-hidden overflow-y-auto overscroll-y-contain pr-2 md:max-h-[min(32rem,70vh)] lg:max-h-[min(36rem,70vh)]"
                  tabIndex={0}
                  role="region"
                  aria-label="Community feedback comments"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {comments.filter(c => !c.Pinned).map((comment, index) => (
                      <CommentCard key={comment.id} comment={comment} index={index} isPinned={false} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 glass rounded-2xl">
              <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No comments yet. Be the first to leave feedback!</p>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default memo(Contact);
