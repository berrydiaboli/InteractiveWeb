var isLoggedIn = false

function gatherUserData() {
    var username = document.getElementById("username").value;
    var password = document.getElementById("password").value;
    var userData = 'Name: ' + username + ', Email: ' + password;
    console.log(userData);  
    if (username == "test" & password == "test") {
        document.getElementById(`login`).style.display= `none`
        isLoggedIn = true
    }
    else {
        document.getElementById(`errorcheck`).textContent = `Wrong Password or Username`
    }
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('userForm').onsubmit = function(event) {
    event.preventDefault(); 
    gatherUserData();       
};});


const TerminalText = `12:34:54 [JOIN] DavidV@plantl0v3r has joined the IRC<br>
                12:44:38 [JOIN] HarryL@arch has joined the IRC<br>
                12:54:02 [HarryL@arch ~]$ So, you are back, welcome back.<br>
                12:56:53 [HarryL@arch ~]$ where did you go? Everyone misses you.<br>
                12:59:08 [HarryL@arch ~]$ Ah I see... well don't let them trample you.<br>
                13:02:43 [HarryL@arch ~]$ <span style="color: red">He</span> is watching, don't forget.<br>
                13:04:22 [HarryL@arch ~]$ I know I know, just be careful.<br>
                12:44:38 [JOIN] HarryL@arch has left the IRC`

var num = 1
function terminalTextAnim() {
    if (num <= TerminalText.length & isLoggedIn) {
        document.getElementById(`termtext`).innerHTML = TerminalText.slice(0,num++) 
        console.log(num + TerminalText.length)
        if(num < TerminalText.length){document.getElementById(`termtext`).innerHTML += "▋"}else{document.getElementById(`termtext`).innerHTML += ""}
    }
}

window.setInterval(terminalTextAnim, 33)