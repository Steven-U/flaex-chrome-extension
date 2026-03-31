document.getElementById('search-btn').onclick = () => {
  const query = document.getElementById('search').value;
  if (query) {
    window.open(`https://www.flaex.ai/?q=${encodeURIComponent(query)}`, '_blank');
  }
};