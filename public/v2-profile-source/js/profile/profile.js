import {
  openProfileStorage
} from "./storage.js";

import {
  openEditProfile
} from "./edit-profile.js";

import {
  openCreatePost
} from "./create-post.js";

import { auth } from "../auth/firebase.js";

const $ = id=>document.getElementById(id);

let storage;
let data;
let activeTab = "overview";

function element(tag,text,className) {
  const node = document.createElement(tag);

  if (text!==undefined) {
    node.textContent = text;
  }

  if (className) node.className = className;

  return node;
}

function renderProfile() {
  const profile = data.profile;

  $("displayName").textContent =
    profile.displayName;

  $("bio").textContent = profile.bio;

  $("username").textContent =
    "Local profile";

  $("avatar").src = profile.avatar ||
    "../../assets/logo/wordii-logo.png";

  $("banner").hidden = !profile.banner;

  document.querySelector(".cover-brand")
    .hidden = Boolean(profile.banner);

  if (profile.banner) {
    $("banner").src = profile.banner;
  } else {
    $("banner").removeAttribute("src");
  }

  $("postCount").textContent =
    data.posts.length;

  renderTab();
}

async function commit(next) {
  await storage.save(next);

  await storage.verifyScope();

  data = next;

  renderProfile();
}

function card(title,description) {
  const node = element(
    "article",undefined,"profile-card"
  );

  node.append(
    element("h3",title),
    element("p",description)
  );

  return node;
}

function renderTab() {
  const content = $("profileContent");

  content.replaceChildren();

  if (activeTab==="overview") {
    content.append(
      card("Account information",
        "Manage your Wordii Chat profile.")
    );
  }

  if (activeTab==="posts") {
    const create = element(
      "button","+ Create post","profile-action"
    );

    create.onclick = ()=>openCreatePost(
      async post=>{
        if (data.posts.length>=10) {
          throw new Error(
            "Local preview limit: 10 posts."
          );
        }

        await commit({
          ...data,
          posts:[post,...data.posts]
        });
      }
    );

    content.append(create);

    if (!data.posts.length) {
      content.append(
        card("No posts yet",
          "Create your first private post.")
      );
    }

    for (const post of data.posts) {
      const item = element(
        "article",undefined,"profile-card"
      );

      item.append(
        element("strong",data.profile.displayName),
        element("p",post.text,"post-text")
      );

      if (post.image) {
        const img = document.createElement("img");

        img.className = "post-image";
        img.src = post.image;
        img.alt = "Post photo";
        img.loading = "lazy";

        item.append(img);
      }

      item.append(
        element(
          "div",
          new Date(post.createdAt).toLocaleString()
            +" · Only me",
          "post-time"
        )
      );

      const remove = element(
        "button","Delete post","post-delete"
      );

      remove.onclick = ()=>{
        const dialog =
          document.createElement("dialog");

        dialog.className = "profile-dialog";

        dialog.append(
          element("h3","Delete this post?"),
          element("p",
            "This removes your local post.")
        );

        const confirm = element(
          "button","Delete","profile-action"
        );

        const cancel = element(
          "button","Cancel","profile-action"
        );

        confirm.onclick = async ()=>{
          confirm.disabled = true;

          try {
            await commit({
              ...data,
              posts:data.posts.filter(
                p=>p.id!==post.id
              )
            });

            dialog.close();

          } catch {
            confirm.disabled = false;
            dialog.append(
              element("p","Unable to delete post.")
            );
          }
        };

        cancel.onclick = ()=>dialog.close();

        dialog.append(confirm,cancel);

        dialog.addEventListener(
          "close",()=>dialog.remove(),{once:true}
        );

        document.body.append(dialog);
        dialog.showModal();
      };

      item.append(remove);
      content.append(item);
    }
  }

  if (activeTab==="followers") {
    content.append(
      card("Followers",
        "Live follower information is not connected.")
    );
  }

  if (activeTab==="settings") {
    content.append(
      card("Account privacy",
        "Local posts are private."),
      card("Account security",
        "Live account settings will be connected later.")
    );
  }
}

async function initialize() {
  storage = await openProfileStorage();

  data = await storage.read();

  const initialUid = auth.currentUser?.uid || null;

  auth.onAuthStateChanged(user=>{
    if ((user?.uid || null)!==initialUid) {
      location.replace("../home/index.html");
    }
  });

  $("editProfile").onclick = ()=>{
    openEditProfile(
      data.profile,
      profile=>commit({...data,profile})
    );
  };

  document.querySelectorAll("[data-tab]")
    .forEach(button=>{
      button.onclick = ()=>{
        activeTab = button.dataset.tab;

        document.querySelectorAll("[data-tab]")
          .forEach(item=>{
            item.classList.toggle(
              "active",item===button
            );
          });

        renderTab();
      };
    });

  renderProfile();
}

$("back").onclick = ()=>{
  location.href = "../home/index.html";
};

initialize().catch(()=>{
  $("profileContent").textContent =
    "Unable to load profile.";

  $("editProfile").disabled = true;
});
