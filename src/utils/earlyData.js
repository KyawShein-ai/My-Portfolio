import { supabase } from '../config/supabase';

let portfolioPromise = null;
let commentsPromise = null;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Request timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function once(promise, clear) {
  return promise.then(
    (result) => result,
    (error) => {
      clear();
      throw error;
    },
  );
}

export function loadPortfolio() {
  if (!portfolioPromise) {
    portfolioPromise = once(withTimeout(Promise.all([
      supabase.from('projects').select('id, "Title", "Description", "Img", "TechStack", "Github"').order('id', { ascending: false }),
      supabase.from('certificates').select('id, "Img"').order('id', { ascending: false }),
    ]), 10000), () => {
      portfolioPromise = null;
    });
  }
  return portfolioPromise;
}

export function loadComments() {
  if (!commentsPromise) {
    commentsPromise = once(withTimeout(
      supabase.from('comments').select('id, "Name", "Comment", "Photo", created_at, "IsAdmin", "Pinned"').order('created_at', { ascending: false }),
      10000,
    ), () => {
      commentsPromise = null;
    });
  }
  return commentsPromise;
}

export function reloadComments() {
  commentsPromise = null;
  return loadComments();
}

loadPortfolio();
loadComments();
