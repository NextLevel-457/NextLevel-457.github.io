var currentChapter = 1
var chapterElement
// Assumes no more than 100 chapters
var chapterCache = ["","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","",""]

const urlParams = new URLSearchParams(window.location.search);
const story = urlParams.get('s');

var metadata = {}

document.addEventListener("DOMContentLoaded", async function(_event) {
    await loadMetadata()

    if (metadata === undefined) {
        document.getElementById("toolbar").remove()
        return
    }

    if (metadata.preamble != undefined) {
        document.getElementById("preamble").innerHTML = metadata.preamble
    }

    document.title = metadata.display_name

    // Remove the toolbar if the story has only one chapter
    if (metadata["one_shot"]) {
        document.getElementById("toolbar").remove()
    } else {
        // Check cookies for last chapter viewed, so we can open that chapter immediately
        var cookie = await cookieStore.get(story + "_chapter");
        if (cookie != null && cookie != undefined) {
            if (cookie.value != null && cookie.value != undefined && !isNaN(Number(cookie.value))) {
                currentChapter = Number(cookie.value)
                console.log("Found cookies: \"" + cookie.value + "\"")
            }
        }

        if (currentChapter < 1 || currentChapter > metadata["chapters"]) currentChapter = 1

        document.getElementById("button_previous").addEventListener("click", function(_event) {
            if (currentChapter > 1) currentChapter -= 1
            loadChapter(currentChapter)
            window.scrollTo(0,0)
        })
        document.getElementById("button_next").addEventListener("click", function(_event) {
            if (currentChapter < metadata["chapters"]) currentChapter += 1
            loadChapter(currentChapter)
            window.scrollTo(0,0)
        })

        document.getElementById("button_first").addEventListener("click", function(_event) {
            currentChapter = 1
            loadChapter(currentChapter)
            window.scrollTo(0,0)
        })
        document.getElementById("button_last").addEventListener("click", function(_event) {
            currentChapter = metadata["chapters"]
            loadChapter(currentChapter)
            window.scrollTo(0,0)
        })
    }

    loadChapter(currentChapter)
});

async function loadMetadata() {
    // Create metadata request
    var xmlhttp = new XMLHttpRequest();
    xmlhttp.open("GET", "story_metadata.json", false);
    // When the request loads, update variables
    xmlhttp.onload = function(_event) {
        var result = JSON.parse(xmlhttp.responseText)
        if (result[story] != undefined) {
            metadata = result[story]
        } else {
            console.error("Metadata for \"" + story + "\" does not exist")
            document.getElementById("error").hidden = false
            document.getElementById("error").innerHTML = "Error when loading metadata: Story \"" + story + "\" does not exist"
            metadata = undefined
        }
    }
    // If it fails, don't change anything, but send an error in the console.
    xmlhttp.onerror = function(_event) {
        console.error("Error when loading metadata: " + xmlhttp.responseText)
        metadata = undefined
        document.getElementById("error").hidden = false
        document.getElementById("error").innerHTML = "Error when loading metadata: " + xmlhttp.responseText
    }
    // Send the request
    await xmlhttp.send();
}

function loadChapter(chapter) {
    // Check cache to see if we can skip loading the chapter
    if (chapterCache[chapter-1] != "") {
        // Delete old element
        if (chapterElement != undefined) document.body.removeChild(chapterElement); chapterElement = undefined
        // Create new element
        var chapterText = chapterCache[chapter-1];
        chapterElement = document.createElement("div");
        chapterElement.innerHTML = chapterText;
        // Add element to webpage
        document.body.appendChild(chapterElement);
        // Update label
        if (metadata.chapter_names != undefined && metadata.chapter_names[chapter-1] != undefined) {
            document.getElementById("chapter_label").innerText = "Chapter " + chapter.toString() + ": " + metadata.chapter_names[chapter-1]
        } else {
            document.getElementById("chapter_label").innerText = "Chapter " + chapter.toString()
        }
        // Update cookies
        cookieStore.set({
            name: story + "_chapter",
            value: currentChapter.toString(),
            expires: Date.now() + (31*24*60*60*1000),
        });
        return
    }
    // Create chapter request
    var xmlhttp = new XMLHttpRequest();
    if (metadata["one_shot"]) {
        xmlhttp.open("GET", "stories/" + story + ".html", true);
    } else {
        xmlhttp.open("GET", "stories/" + story + "_chapters/" + chapter.toString() + ".html", true);
    }
    // When the request loads, delete the old element and create the new one
    xmlhttp.onload = function(_event) {
        // Delete old element
        if (chapterElement != undefined) document.body.removeChild(chapterElement); chapterElement = undefined
        // Cache response
        chapterCache[chapter-1] = xmlhttp.responseText;
        // Create new element
        var chapterText = xmlhttp.responseText;
        chapterElement = document.createElement("div");
        chapterElement.innerHTML = chapterText;
        // Add element to webpage
        document.body.appendChild(chapterElement);
        if (metadata["one_shot"] != true) {
            // Update label
            if (metadata.chapter_names != undefined && metadata.chapter_names[chapter-1] != undefined) {
                document.getElementById("chapter_label").innerText = "Chapter " + chapter.toString() + ": " + metadata.chapter_names[chapter-1]
            } else {
                document.getElementById("chapter_label").innerText = "Chapter " + chapter.toString()
            }
            // Update cookies
            cookieStore.set({
                name: story + "_chapter",
                value: currentChapter.toString(),
                expires: Date.now() + (31*24*60*60*1000),
            });
        }
    }
    // If it fails, don't change anything, but send an error in the console.
    // TODO: Create a visible error popup
    xmlhttp.onerror = function(_event) {
        console.error("Error when loading chapter " + chapter.toString() + ": " + xmlhttp.responseText)
    }
    // Send the request
    xmlhttp.send();
}
