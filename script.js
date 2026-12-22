const firebaseConfig = {
    apiKey: "AIzaSyDtKPTmA5d8KsOtWdi3BQ0rqaAElxDGmjk",
    authDomain: "christmas-tree-3afc9.firebaseapp.com",
    databaseURL: "https://christmas-tree-3afc9-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "christmas-tree-3afc9",
    appId: "1:83646983502:web:775921ebfdd90f5e70821f"
};
 
firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");
 
 
const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
 
const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");
 
const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");
const drawCanvas = document.getElementById("drawCanvas");
const clearCanvas = document.getElementById("clearCanvas");
const readDrawing = document.getElementById("readDrawing");
const ctx = drawCanvas.getContext("2d");

ctx.lineWidth = 3;
ctx.lineCap = "round";
ctx.strokeStyle = "#111111";

let drawing = false;
let hasDrawn = false;

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
 
 
function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
 
    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
        if (gift.drawing) {
            readDrawing.src = gift.drawing;
            readDrawing.hidden = false;
        } else {
            readDrawing.hidden = true;
        }
    });
    
 
    tree.appendChild(image);
 
    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}
 
 
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
});
 
 
hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
 
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
 
cancelButton.addEventListener("click", stopPlacing);
 
 
tree.addEventListener("click", function (event) {
    if (!placing) return;
 
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
 
    stopPlacing();
    writeBox.showModal();
});
 
 
form.addEventListener("submit", function (event) {
    event.preventDefault();
    const picture = form.querySelector("input[name='gift']:checked").value;

    notebook.push({
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        picture: picture,
        drawing: hasDrawn ? drawCanvas.toDataURL("image/png") : "",
        x: tapX,
        y: tapY
    });

    ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    hasDrawn = false;
 
    messageInput.value = "";
    writeBox.close();
});
 
 
formCancel.addEventListener("click", function () {
    writeBox.close();
});
 
closeButton.addEventListener("click", function () {
    readBox.close();
});

function getPos(e) {
    const rect = drawCanvas.getBoundingClientRect();
    return {
        x: (e.clientX - rect.left) * (drawCanvas.width / rect.width),
        y: (e.clientY - rect.top) * (drawCanvas.height / rect.height)
    };
}

drawCanvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    hasDrawn = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
});

drawCanvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
});

window.addEventListener("pointerup", () => {
    drawing = false;
});

clearCanvas.addEventListener("click", () => {
    ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    hasDrawn = false;
});
