const dummy = (blogs) => {
  return 1;
};

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0);
};

const favoriteBlog = (blogs) => {
  if (blogs.length == 0) {
    return null;
  }
  return blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  );
};

const mostBlogs = (blogs) => {
  if (blogs.length == 0) {
    return null;
  }

  const counts = {};
  for (const blog of blogs) {
    counts[blog.author] = (counts[blog.author] || 0) + 1;
  }

  const authors = Object.keys(counts).map((author) => ({
    author: author,
    blogs: counts[author],
  }));

  return authors.reduce((most, current) =>
    current.blogs > most.blogs ? current : most
  );
};

const mostLikes = (blogs) => {
  if (blogs.length == 0) {
    return null;
  }

  const counts = {};
  for (const blog of blogs) {
    counts[blog.author] = (counts[blog.author] || 0) + blog.likes;
  }

  const authors = Object.keys(counts).map((author) => ({
    author: author,
    likes: counts[author],
  }));

  return authors.reduce((most, current) =>
    current.likes > most.likes ? current : most
  );
};

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes };
