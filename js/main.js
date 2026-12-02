function createElemWithText(elemName = "p", text = "", className) {
  const element = document.createElement(elemName);
  element.textContent = text;
  if (className) {
    element.className = className;
  };
  return element;
};

function createSelectOptions(userData) {
  if (userData === undefined) {
    return;
  };
    
  const options = [];

  userData.forEach((user) => {
    const option = document.createElement('option')
    option.value = user.id;
    option.textContent = user.name;
    options.push(option);
  });

  return options;
};

function toggleCommentSection(postId) {
  if (postId === undefined) {
    return;
  };

  const element = document.querySelector(`section[data-post-id="${postId}"]`);

  if (!element) {
    return null;
  };

  element.classList.toggle("hide");
  return element;
};

function toggleCommentButton(postId) {
  if (postId === undefined) {
    return;
  };

  const button = document.querySelector(`button[data-post-id="${postId}"]`);
    
  if (!button) {
    return null;
  };

  button.textContent === "Show Comments" ? (button.textContent = "Hide Comments") : (button.textContent = "Show Comments");
  return button;
};

function deleteChildElements(parentElement) {
  if (!parentElement?.tagName) {
    return;
  };
    
  let child = parentElement.lastElementChild;

  while (child) {
    parentElement.removeChild(child);
    child = parentElement.lastElementChild;
  };

  return parentElement;
};

function addButtonListeners() {
  const mainButtons = document.querySelectorAll('main button');

  if (mainButtons) {
    mainButtons.forEach((button) => {
      const postId = button.dataset.postId;
            
      if (postId) {
        button.addEventListener("click", (event) => {
          toggleComments(event, postId);
        });
      };
    }); 
  };

  return mainButtons;
};

function removeButtonListeners() {
  const mainButtons = document.querySelectorAll('main button');

  if(mainButtons) {
    mainButtons.forEach((button) => {
      const postId = button.dataset.postId;

      if (postId) {
        button.removeEventListener("click", (event) => {
          toggleComments(event, postId);
        });
      };
    });
  };

  return mainButtons;
};

function createComments(userComments) {
  if (!userComments) {
    return;
  };
    
  const fragment = document.createDocumentFragment();

  userComments.forEach((comment) => {
    const articleElem = document.createElement('article'); 
    const h3Elem = createElemWithText('h3', comment.name);
    const pElem1 = createElemWithText('p', comment.body);
    const pElem2 = createElemWithText('p', `From: ${comment.email}`);
    articleElem.append(h3Elem, pElem1, pElem2);
    fragment.append(articleElem);
  });

  return fragment;
};

function populateSelectMenu(userData) {
  if (!userData) {
    return;
  };
    
  const selectMenu = document.getElementById('selectMenu'); 
  const options = createSelectOptions(userData);
    
  options.forEach((option) => {
    selectMenu.append(option);
  });

  return selectMenu;
};

async function getUsers() {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users');
    const jsonUserData = await response.json();
    return jsonUserData;
  } catch (error) {
    console.error("Failed to fetch user data.", error); 
  };
}; 

async function getUserPosts(userId) {
  if (!userId) {
    return;
  };
    
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${userId}`);
    const jsonUserPosts = await response.json();
    return jsonUserPosts;
  } catch (error) {
    console.error("Failed to fetch posts for specific user.", error);
  };
};

async function getUser(userId) {
  if (!userId) {
    return;
  };
    
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`);
    const jsonUser = await response.json();
    return jsonUser;
  } catch (error) {
    console.error("Failed to fetch specific user.", error);
  };
};

async function getPostComments(postId) {
  if (!postId) {
    return;
  };
    
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${postId}`);
    const jsonPostComments = await response.json();
    return jsonPostComments;
  } catch (error) {
    console.error("Failed to fetch comments for specific post.", error);
  };
};

async function displayComments(postId) {
  if (!postId) {
    return;
  };

  const sectionElem = document.createElement('section');
  sectionElem.dataset.postId = postId; 
  sectionElem.classList.add("comments", "hide");

  const comments = await getPostComments(postId);
  const fragment = createComments(comments); 
  sectionElem.append(fragment);

  return sectionElem;
};

async function createPosts(jsonPostData) {
  if (!jsonPostData) {
    return;
  };
    
  const fragment = document.createDocumentFragment();

  for (const post of jsonPostData) {
    const articleElem = document.createElement('article');
    const h2Elem = createElemWithText("h2", post.title);
    const pBody = createElemWithText("p", post.body);
    const pPostId = createElemWithText("p", `Post ID: ${post.id}`);

    const author = await getUser(post.userId);
    const pAuthor = createElemWithText(
      "p",
      `Author: ${author.name} with ${author.company.name}`
    );
    const pCatchPhrase = createElemWithText(
      "p",
      author.company.catchPhrase
    );

    const button = createElemWithText('button', "Show Comments");
    button.dataset.postId = post.id;

    const section = await displayComments(post.id);

    articleElem.append(
      h2Elem,
      pBody,
      pPostId,
      pAuthor,
      pCatchPhrase,
      button,
      section
    );

    fragment.append(articleElem);
  };

  return fragment;
};

async function displayPosts(posts) {
  const mainElem = document.querySelector('main');
  const element = posts 
    ? await createPosts(posts) 
    : createElemWithText("p", "Select an Employee to display their posts.", "default-text");
    
  mainElem.append(element);
  return element;
};

function toggleComments(event, postId) {
  if (!event || !postId) {
    return;
  };
    
  event.target.listener = true;
  const section = toggleCommentSection(postId);
  const button = toggleCommentButton(postId);
  return [section, button];
};

async function refreshPosts(posts) {
  if (!posts) {
    return;
  };
    
  const removeButtons = removeButtonListeners();
  const main = deleteChildElements(document.querySelector('main'));
  const fragment = await displayPosts(posts);
  const addButtons = addButtonListeners(); 
  return [removeButtons, main, fragment, addButtons];
};

async function selectMenuChangeEventHandler(event) {
  if (!event) {
    return;
  };

  const selectMenu = document.getElementById('selectMenu');
  selectMenu.disabled = true;

  const userId = Number(event?.target?.value) || 1;
  const posts = await getUserPosts(userId);
  const refreshPostsArray = await refreshPosts(posts);
    
  selectMenu.disabled = false;

  return [userId, posts, refreshPostsArray];
};

async function initPage() {
  const users = await getUsers();
  const select = populateSelectMenu(users);
  return [users, select];
};

async function initApp() {
  await initPage();
  const selectMenu = document.getElementById('selectMenu');
  selectMenu.addEventListener("change", selectMenuChangeEventHandler);
};

document.addEventListener("DOMContentLoaded", initApp);