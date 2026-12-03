const widget_template = '<div class="story_widget"><h3>{0}</h3><a href="story.html?s={1}" class="story_btn">Read</a><p>{2}</p></div>'

function format(str, ...values) {
  return str.replace(/{(\d+)}/g, function(match, index) {
    return typeof values[index] !== 'undefined' ? values[index] : match;
  });
}

document.addEventListener("DOMContentLoaded",function(_event) {
    // Create metadata request
    var xmlhttp = new XMLHttpRequest();
    xmlhttp.open("GET", "story_metadata.json", true);
    // When the request loads, update variables
    xmlhttp.onload = function(_event) {
        var result = JSON.parse(xmlhttp.responseText)
        Object.keys(result).forEach(story => {
            var widget = format(widget_template,result[story].display_name,story,result[story].description)
            document.body.innerHTML += widget
        });
    }
    // If it fails, don't change anything, but send an error in the console.
    xmlhttp.onerror = function(_event) {
        console.error("Error when loading metadata: " + xmlhttp.responseText)
        metadata = undefined
        document.getElementById("error").hidden = false
        document.getElementById("error").innerHTML = "Error when loading metadata: " + xmlhttp.responseText
    }
    // Send the request
    xmlhttp.send();
})