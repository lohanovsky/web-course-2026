const postsContainer = document.getElementById("posts");
const searchInput = document.getElementById("search");
const status = document.getElementById("status");
const empty = document.getElementById("empty");

const posts = [];
const pageSize = 10;
const totalPosts = 100;
let isLoading = false;
let isFinished = false;
let query = "";
let searchTimer;

function renderPosts() {
  const visiblePosts = posts.filter((post) =>
    post.title.toLowerCase().includes(query)
  );

  postsContainer.replaceChildren();
  const fragment = document.createDocumentFragment();

  visiblePosts.forEach((post) => {
    const card = document.createElement("article");
    const title = document.createElement("h2");
    const body = document.createElement("p");
    const author = document.createElement("small");

    card.className = "post";
    title.textContent = post.title;
    body.textContent = post.body;
    author.textContent = `Автор: ${post.userId}`;
    card.append(title, body, author);
    fragment.append(card);
  });

  postsContainer.append(fragment);
  empty.hidden = visiblePosts.length > 0 || posts.length === 0;
}

function renderStatus() {
  if (isLoading) {
    status.textContent = "Загрузка...";
  } else if (isFinished) {
    status.textContent = "Больше постов нет";
  } else {
    status.textContent = "";
  }
}

async function loadPosts() {
  if (isLoading || isFinished) return;

  isLoading = true;
  renderStatus();

  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts?_start=${posts.length}&_limit=${pageSize}`
    );

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }

    const newPosts = await response.json();
    posts.push(...newPosts);

    if (newPosts.length < pageSize || posts.length >= totalPosts) {
      isFinished = true;
    }

    renderPosts();
  } catch (error) {
    status.textContent = "Не удалось загрузить посты. Проверьте интернет и попробуйте ещё раз.";
    return;
  } finally {
    isLoading = false;
  }

  renderStatus();
}

function checkScroll() {
  const distanceToBottom =
    document.documentElement.scrollHeight - window.scrollY - window.innerHeight;

  if (distanceToBottom <= 200) {
    loadPosts();
  }
}

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    query = searchInput.value.trim().toLowerCase();
    renderPosts();
  }, 300);
});

window.addEventListener("scroll", checkScroll);
loadPosts();
