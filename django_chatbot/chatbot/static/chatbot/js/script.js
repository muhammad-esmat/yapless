const renameThreadForm = document.querySelector(".rename_thread_form");
const renameThreadEl = document.querySelector(".rename_thread");
// any element can have a querySelector function
const sidebarContainer = document.querySelector(".sidebar-container");
const openContainerBtn = document.querySelector(".open-container-btn");
const sidebarContainerUnderlay = document.querySelector(
  ".sidebar-container-underlay",
);


const messagesList = document.querySelector(".messages-list");
const messageForm = document.querySelector(".message-form");
const messageInput = document.querySelector(".message-input");

/* 
const editThread = document.querySelectorAll(".edit-thread");
const editThreadBtn = document.querySelectorAll(".edit-thread-btn");
const editThreadControls = document.querySelectorAll(".edit-thread-list");
*/

if (renameThreadForm) {
  const renameInput = document.querySelector(".rename_input");
  const hashidInput = document.querySelector(".hashid_input");
  renameThreadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const new_name = renameInput.value.trim();
    const hash_id = hashidInput.value;
    
    fetch(`/ct/rename/${hash_id}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        csrfmiddlewaretoken: document.querySelector(
          ".rename_thread_form [name=csrfmiddlewaretoken]",
        ).value,
        new_name: new_name,
      }),
    }).then((response) => {
      if (response.headers.get("content-type").includes("application/json")) {
        response
          .json()
          .then((response) => {
            // console.log(response)
            const newTitle = response.newTitle;
            document.title = newTitle;

            const threadList = response.threadList;
            const threadsContainer =
              document.querySelector(".threads-container");
            threadsContainer.innerHTML = "";
            threadList.forEach((t) => {
              const threadContainer = document.createElement("div");
              threadContainer.classList.add("thread-container");
              const threadLink = `
                <a href="${t.url}">${t.title}</a>
              `;
              threadContainer.innerHTML = threadLink;
              threadsContainer.appendChild(threadContainer);
            });
          })
          .catch((e) => console.log(e));
      }
    });
  });
  renameThreadEl.addEventListener("click", () => {
    renameThreadForm.classList.toggle("display-none");
    if (!renameThreadForm.classList.contains("display-none")) {
      renameInput.focus();
      renameInput.selectionStart = renameInput.value.length;
      renameInput.selectionEnd = renameInput.value.length;
    }
  });
}

openContainerBtn.addEventListener("click", (e) => {
  sidebarContainerUnderlay.classList.add("sidebar-active");
  sidebarContainer.classList.add("sidebar-active");
  openContainerBtn.classList.add("sidebar-active");
});
sidebarContainerUnderlay.addEventListener("click", (e) => {
  // console.log("underlay clicked");
  sidebarContainerUnderlay.classList.remove("sidebar-active");
  sidebarContainer.classList.remove("sidebar-active");
  openContainerBtn.classList.remove("sidebar-active");
});

/*
Array.from(editThreadBtn).forEach(btn => {
btn.addEventListener("click", () => {
btn.nextElementSibling.classList.remove("display-none");
});
})

document.addEventListener("click", e => {
editThreadControls.forEach(et => {
if (!e.composedPath().includes(et.parentElement)) {
et.classList.add("display-none");
}
})
})
*/

let chatHistory = [];
let messages = document.querySelectorAll(".message-content");
if (messages.length > 0) {
  for (let i = 1; i < messages.length; i = i + 2) {
    chatHistory.push(
      `User: ${messages[i].innerHTML} | Chatbot: ${messages[i + 1].innerHTML}`,
    );
  }
}
// console.log(chatHistory)

messageForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const message = messageInput.value.trim();
  // console.log(chatHistory);

  if (message.length === 0) return;

  let messageElement = document.createElement("LI");
  messageElement.classList.add("message", "sent");

  messageElement.innerHTML = `
    <div class="message-text">
    <div class="message-sender">
    <b>You</b>
    </div>
    <div class="message-content">
    ${message}
    </div>
    </div>
    `;
  messagesList.appendChild(messageElement);
  messageInput.value = "";

  // fetch takes options object as a second parameter
  const params = new URLSearchParams({
    csrfmiddlewaretoken: document.querySelector("[name=csrfmiddlewaretoken]")
      .value,
    message: message,
  });

  chatHistory.forEach((chat) => {
    params.append("chat", chat);
  });
  fetch("", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  })
    .then((response) => {
      const contentType = response.headers.get("content-type");
      if (contentType) {
        if (contentType.indexOf("application/json") !== -1) {
          response
            .json()
            .then((data) => {
              const response_message = data.ai_response;
              const error_message = data.error_message;
              // console.log("response message: ", response_message)
              // console.log("error message: ", error_message)
              if (response_message) {
                chatHistory.push(
                  `User: ${message} Chatbot: ${response_message}`,
                );

                const messageEl = document.createElement("LI");
                messageEl.classList.add("message", "received");
                messageEl.innerHTML = `
                <div class="message-text">
                <div class="message-sender"><b>Chatbot</b></div>
                <div class="message-content">${response_message}</div>
                </div>`;

                messagesList.appendChild(messageEl);
              } else if (error_message) {
                chatHistory.push(
                  `User: ${message} Chatbot: ${response_message}`,
                );

                const messageEl = document.createElement("LI");
                messageEl.classList.add("message", "error");
                messageEl.innerHTML = `
                <div class="message-text">
                <div class="message-sender"><b>Chatbot</b></div>
                <div class="message-content">${error_message}</div>
                </div>`;

                messagesList.appendChild(messageEl);
              }
            })
            .catch((err) =>
              console.log(`Error while fetching JSON response: ${err}`),
            );
        } else if (contentType.indexOf("text/html") !== -1) {
          window.location.href = response.url;
        }
      }
    })
    .catch((err) => console.log(err));
});
