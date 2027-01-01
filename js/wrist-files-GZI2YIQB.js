import"./chunk-WOT6VMZA.js";var n={"Build for my watch.command":{t:`#!/bin/bash
# Builds Headland.prg for your watch with Garmin's own compiler. Changes nothing outside this folder,
# except for a signing key that is kept in ~/Library/Application Support/Headland.
cd "$(dirname "$0")" || exit 1
CIQ="$HOME/Library/Application Support/Garmin/ConnectIQ"; NEAR="$HOME/ConnectIQ/Headland"
stop() { echo; echo "$1"; echo; read -r -p "Press Enter to close. "; exit 1; }

[ -f "$CIQ/current-sdk.cfg" ] || stop "Garmin's SDK is not there yet. Open the Connect IQ SDK Manager, sign in and install the newest SDK and your watch."
SDK="$(tr -d '\\r\\n' < "$CIQ/current-sdk.cfg")"; SDK="\${SDK%/}"
[ -f "$SDK/bin/monkeybrains.jar" ] || stop "The SDK Manager has no active SDK. Open it and tick the newest one."
JAVA=""; for j in "$PWD/java/bin/java" "$NEAR/java/bin/java" "$JAVA_HOME/bin/java" /usr/bin/java "$(command -v java)"; do [ -n "$j" ] && "$j" -version >/dev/null 2>&1 && { JAVA="$j"; break; }; done
[ -n "$JAVA" ] || stop "Garmin's compiler needs Java. Install it from adoptium.net, then start this again."
DEV="$CIQ/Devices"; [ -d "$DEV" ] || DEV="$HOME/ConnectIQ/Devices"

# only watches with their own maps can show the route
MAPS="fenix5plus fenix5splus fenix5xplus fenix6pro fenix6spro fenix6xpro fenix7 fenix7s fenix7x fenix7pro fenix7spro fenix7xpro fenix7pronowifi fenix7xpronowifi fenix843mm fenix847mm fenix8pro47mm fenix8solar47mm fenix8solar51mm fenix943mm fenix947mm fenix9pro43mm fenix9pro47mm fenix9pro51mm fenix9prosolar47mm fenix9prosolar51mm fenixe epix2 epix2pro42mm epix2pro47mm epix2pro51mm fr945 fr945lte fr955 fr965 fr970 enduro3 enduro4 marqadventurer marqathlete marqaviator marqcaptain marqcommander marqdriver marqexpedition marqgolfer marq2 marq2aviator marq3 descentmk2 descentmk2s descentmk343mm descentmk351mm d2mach1 d2mach2 d2mach2pro approachs7243mm approachs7247mm venux1"
LIST=(); ALL=(); for d in "$DEV"/*/; do [ -d "$d" ] || continue; n="$(basename "$d")"; ALL+=("$n"); case " $MAPS " in *" $n "*) LIST+=("$n");; esac; done
[ \${#ALL[@]} -gt 0 ] || stop "Your watch is not installed yet. In the SDK Manager open the tab Devices and download it."
[ \${#LIST[@]} -gt 0 ] || { LIST=("\${ALL[@]}"); echo "None of these is on my list of watches with maps. If yours has maps, choose it anyway."; }
# the name on the box, next to Garmin's short name
title() { sed -n 's/.*"displayName"[[:space:]]*:[[:space:]]*"\\([^"]*\\)".*/\\1/p' "$DEV/$1/compiler.json" 2>/dev/null | head -1; }
W="\${1:-}"
if [ -z "$W" ]; then
  if [ \${#LIST[@]} -eq 1 ]; then W="\${LIST[0]}"; else
    while [ -z "$W" ]; do
      read -r -p "Which watch? Type a part of the name, for example 8 47: " Q; HIT=()
      for n in "\${LIST[@]}"; do t="$(title "$n")"; ok=1; for q in $Q; do printf '%s %s' "$t" "$n" | grep -qi -- "$q" || ok=0; done; [ $ok = 1 ] && HIT+=("$n"); done
      [ \${#HIT[@]} -eq 0 ] && { echo "Nothing found."; continue; }
      for i in "\${!HIT[@]}"; do echo "  $((i+1))  $(title "\${HIT[$i]}")"; done
      read -r -p "Number, or Enter to search again: " N; case "$N" in ''|*[!0-9]*) continue;; esac; W="\${HIT[$((N-1))]:-}"
    done
  fi
fi
[ -n "$W" ] || stop "No watch chosen."

# older watches take a small number of files in one app
case "$W" in fenix5*|fenix6*|fr945*|descentmk2*|marqadventurer|marqathlete|marqaviator|marqcaptain|marqcommander|marqdriver|marqexpedition|marqgolfer)
  [ "$(ls resources/tours 2>/dev/null | wc -l)" -gt 250 ] && stop "This watch holds only about 200 tours and days in one app. In Headland choose your saved tours instead of all, then start this again.";; esac

# one key for ever: with another key the watch would take an update for a different app
KEYDIR="$HOME/Library/Application Support/Headland"; KEY="$KEYDIR/developer_key.der"; [ -f "$KEY" ] || { [ -f "$NEAR/key.der" ] && KEY="$NEAR/key.der"; }
if [ ! -f "$KEY" ]; then mkdir -p "$KEYDIR"; openssl genrsa -out "$KEYDIR/key.pem" 4096 2>/dev/null && openssl pkcs8 -topk8 -inform PEM -outform DER -in "$KEYDIR/key.pem" -out "$KEY" -nocrypt || stop "The signing key could not be made."; rm -f "$KEYDIR/key.pem"; fi

sed "s/<iq:product id=\\"[^\\"]*\\"/<iq:product id=\\"$W\\"/" manifest.xml > manifest.tmp && mv manifest.tmp manifest.xml
echo "Building Headland for $(title "$W"). This takes a minute or two."
"$JAVA" -Xms1g -Dfile.encoding=UTF-8 -Dapple.awt.UIElement=true -classpath "$SDK/bin/monkeybrains.jar" com.garmin.monkeybrains.Monkeybrains -d "$W" -f monkey.jungle -o Headland.prg -y "$KEY" -r || stop "The build failed. Copy the lines above and send them to Claude."
echo; echo "Done: Headland.prg. Copy it to GARMIN, Apps on the watch."; open -R Headland.prg 2>/dev/null
read -r -p "Press Enter to close. "
`},"Read me first.html":{t:`<!doctype html><html lang="en"><meta charset="utf-8"><title>Headland on your watch</title><meta name="viewport" content="width=device-width">
<style>body{font:16px/1.55 system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#16242b}h1{font-size:28px;line-height:1.2}h2{font-size:19px;margin-top:32px}li{margin:8px 0}code{background:#eef2f2;padding:1px 5px;border-radius:3px}a{color:#a31c12}</style>
<h1>Headland on your Garmin watch</h1>
<p>This folder holds the watch app with the tours you chose. Garmin only lets apps on a watch that were built for exactly this model with its own free tools, so the last step runs on your computer. The first time takes about 20 minutes, later only one.</p>
<h2>Once</h2>
<ol>
<li>Install <b>Java</b> from <a href="https://adoptium.net">adoptium.net</a>. Garmin\u2019s compiler needs it.</li>
<li>Install the <b>Connect IQ SDK Manager</b> from <a href="https://developer.garmin.com/connect-iq/sdk/">developer.garmin.com/connect-iq/sdk</a>. Accept the licence and sign in with your Garmin account.</li>
<li>In the SDK Manager install the newest <b>SDK</b>. Then open <b>Devices</b> and download your watch.</li>
<li>On a Mac install <b>OpenMTP</b> from <a href="https://openmtp.ganeshrvel.com">openmtp.ganeshrvel.com</a>. The Finder does not show newer Garmin watches.</li>
<li>The tours of Headland bring their own map. One more page shows the map of your watch, and a watch bought in Europe holds only the map of Europe. For other parts of the world load Garmin\u2019s free map once: on a f\u0113nix 8 hold the middle left button, then Watch Settings, Map &amp; Navigation, Map Manager, TopoActive Maps, Add Map. On older watches hold MENU, then Map, Map Manager. The download needs Wi-Fi and the charging cable.</li>
</ol>
<h2>Every time you want other tours on the watch</h2>
<ol>
<li>Open <b>Terminal</b>, type <code>bash</code> and a space, drag <b>Build for my watch.command</b> into the window and press Enter. (A double click works too, if macOS lets you.)</li>
<li>Type a part of the name of your watch, for example <code>8 47</code>, and choose it. After a minute there is a new file, <b>Headland.prg</b>.</li>
<li>Close Garmin Express. Plug the watch in and open it in OpenMTP (or in the Explorer on Windows). Copy Headland.prg to <b>Internal Storage, GARMIN, Apps</b>.</li>
<li>Unplug the watch. Press START and scroll down: Headland is in the list with the activities.</li>
</ol>
<h2>On the watch</h2>
<ul>
<li>Choose a part of the world, a region, a tour and a day. <b>Go on</b> brings you back to the place where you stopped.</li>
<li><b>UP and DOWN</b> or a swipe change between map, figures, summits, your walk, height profile, Garmin\u2019s map and help. The dots at the left edge say where you are.</li>
<li><b>Trial walk:</b> to see at home how the watch guides, press START on the page of the route. Far from the route the watch offers a walk in fast motion. START goes on to the next turn, BACK ends it, and nothing is recorded.</li>
<li><b>Summits:</b> hold the watch flat and point its top at a mountain. It shows the name, the height and how far away it is.</li>
<li><b>Turning time:</b> when the daylight does not last for the whole tour, the figures page says until when you can turn back. You are then down half an hour before sunset.</li>
<li><b>Back the same way</b> is in the menu during a pause. The watch guides you back and goes on recording.</li>
<li><b>Voice:</b> a watch with a loudspeaker says aloud where to turn. Switch it off in the menu.</li>
<li><b>START</b> records the walk or pauses it. It appears in Garmin Connect as a hike.</li>
<li><b>BACK</b> opens the menu to save and end. Hold UP for more: closer, further away, north up, voice.</li>
<li>The watch vibrates before every fork, when you are more than 45 m beside the route for a few seconds, when you are back on it, and 160 m before a section graded T3 or harder.</li>
</ul>
<h2>On Windows, or by hand</h2>
<p>Put your watch model into <code>manifest.xml</code>, make a key with OpenSSL, then run in this folder:<br><code>monkeyc -d fenix7 -f monkey.jungle -o Headland.prg -y developer_key.der -r</code></p>
<p>Map data \xA9 OpenStreetMap contributors, Open Database License. Heights from Mapterhorn. Headland is not made or checked by Garmin.</p></html>
`},"manifest.xml":{t:`<?xml version="1.0"?>
<iq:manifest version="3" xmlns:iq="http://www.garmin.com/xml/connectiq">
    <iq:application id="6f3b1c0a9d5e4b7f8a2c41d07e93b6a5" type="watch-app" name="@Strings.AppName" entry="HeadlandApp" launcherIcon="@Drawables.LauncherIcon" minApiLevel="3.3.0" version="2.3.0">
        <iq:products>
            <iq:product id="fenix847mm"/>
        </iq:products>
        <iq:permissions>
            <iq:uses-permission id="AudioOutput"/>
            <iq:uses-permission id="Communications"/>
            <iq:uses-permission id="Fit"/>
            <iq:uses-permission id="Positioning"/>
            <iq:uses-permission id="Sensor"/>
        </iq:permissions>
        <iq:languages>
            <iq:language>eng</iq:language>
        </iq:languages>
        <iq:barrels/>
    </iq:application>
</iq:manifest>
`},"monkey.jungle":{t:`project.manifest = manifest.xml
project.typecheck = 0
# watches whose loudspeaker is open to apps speak
base.sourcePath = source;voice
base.resourcePath = resources;resources-voice
# all others stay quiet
fenix5plus.sourcePath = source;quiet
fenix5plus.resourcePath = resources
fenix5splus.sourcePath = source;quiet
fenix5splus.resourcePath = resources
fenix5xplus.sourcePath = source;quiet
fenix5xplus.resourcePath = resources
fenix6pro.sourcePath = source;quiet
fenix6pro.resourcePath = resources
fenix6spro.sourcePath = source;quiet
fenix6spro.resourcePath = resources
fenix6xpro.sourcePath = source;quiet
fenix6xpro.resourcePath = resources
fenix7.sourcePath = source;quiet
fenix7.resourcePath = resources
fenix7s.sourcePath = source;quiet
fenix7s.resourcePath = resources
fenix7x.sourcePath = source;quiet
fenix7x.resourcePath = resources
fenix7pro.sourcePath = source;quiet
fenix7pro.resourcePath = resources
fenix7spro.sourcePath = source;quiet
fenix7spro.resourcePath = resources
fenix7xpro.sourcePath = source;quiet
fenix7xpro.resourcePath = resources
fenix7pronowifi.sourcePath = source;quiet
fenix7pronowifi.resourcePath = resources
fenix7xpronowifi.sourcePath = source;quiet
fenix7xpronowifi.resourcePath = resources
epix2.sourcePath = source;quiet
epix2.resourcePath = resources
epix2pro42mm.sourcePath = source;quiet
epix2pro42mm.resourcePath = resources
epix2pro47mm.sourcePath = source;quiet
epix2pro47mm.resourcePath = resources
epix2pro51mm.sourcePath = source;quiet
epix2pro51mm.resourcePath = resources
fr945.sourcePath = source;quiet
fr945.resourcePath = resources
fr945lte.sourcePath = source;quiet
fr945lte.resourcePath = resources
fr955.sourcePath = source;quiet
fr955.resourcePath = resources
fr965.sourcePath = source;quiet
fr965.resourcePath = resources
marqadventurer.sourcePath = source;quiet
marqadventurer.resourcePath = resources
marqathlete.sourcePath = source;quiet
marqathlete.resourcePath = resources
marqaviator.sourcePath = source;quiet
marqaviator.resourcePath = resources
marqcaptain.sourcePath = source;quiet
marqcaptain.resourcePath = resources
marqcommander.sourcePath = source;quiet
marqcommander.resourcePath = resources
marqdriver.sourcePath = source;quiet
marqdriver.resourcePath = resources
marqexpedition.sourcePath = source;quiet
marqexpedition.resourcePath = resources
marqgolfer.sourcePath = source;quiet
marqgolfer.resourcePath = resources
marq2.sourcePath = source;quiet
marq2.resourcePath = resources
marq2aviator.sourcePath = source;quiet
marq2aviator.resourcePath = resources
descentmk2.sourcePath = source;quiet
descentmk2.resourcePath = resources
descentmk2s.sourcePath = source;quiet
descentmk2s.resourcePath = resources
descentmk343mm.sourcePath = source;quiet
descentmk343mm.resourcePath = resources
descentmk351mm.sourcePath = source;quiet
descentmk351mm.resourcePath = resources
d2mach1.sourcePath = source;quiet
d2mach1.resourcePath = resources
venu2.sourcePath = source;quiet
venu2.resourcePath = resources
venu2plus.sourcePath = source;quiet
venu2plus.resourcePath = resources
venu2s.sourcePath = source;quiet
venu2s.resourcePath = resources
venu3.sourcePath = source;quiet
venu3.resourcePath = resources
venu3s.sourcePath = source;quiet
venu3s.resourcePath = resources
vivoactive5.sourcePath = source;quiet
vivoactive5.resourcePath = resources
fr255.sourcePath = source;quiet
fr255.resourcePath = resources
fr265.sourcePath = source;quiet
fr265.resourcePath = resources
fr265s.sourcePath = source;quiet
fr265s.resourcePath = resources
`},"quiet/Voice.mc":{t:`// For watches that do not let apps use a loudspeaker: the guide buzzes and beeps, and the menu shows no voice.
import Toybox.Lang;

class Voice {
    var on = false;
    function initialize() { }
    function can() { return false; }
    function turn(v) { }
    function say(name) { return false; }
    function busy() { return false; }
    function hush() { }
}
`},"resources/drawables/drawables.xml":{t:`<drawables>
    <bitmap id="LauncherIcon" filename="launcher_icon.png" />
</drawables>
`},"resources/drawables/launcher_icon.png":{b:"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"},"resources/settings/settings.xml":{t:`<resources>
    <properties>
        <property id="route" type="string"></property>
    </properties>
    <settings>
        <setting propertyKey="@Properties.route" title="@Strings.RouteTitle" prompt="@Strings.RoutePrompt">
            <settingConfig type="alphaNumeric" maxLength="6000" />
        </setting>
    </settings>
</resources>
`},"resources/strings/strings.xml":{t:`<strings>
    <string id="AppName">Headland</string>
    <string id="Version">2.3.0</string>
    <string id="RouteTitle">Route code</string>
    <string id="RoutePrompt">Paste the code that Headland copied for you</string>
</strings>
`},"resources-voice/audio/again.ogg":{b:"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"},"resources-voice/audio/audio.xml":{t:`<resources>
    <audio id="near_keep_l" filename="near_keep_l.ogg" />
    <audio id="keep_l" filename="keep_l.ogg" />
    <audio id="keep_l_l" filename="keep_l_l.ogg" />
    <audio id="keep_l_r" filename="keep_l_r.ogg" />
    <audio id="near_keep_r" filename="near_keep_r.ogg" />
    <audio id="keep_r" filename="keep_r.ogg" />
    <audio id="keep_r_l" filename="keep_r_l.ogg" />
    <audio id="keep_r_r" filename="keep_r_r.ogg" />
    <audio id="near_turn_l" filename="near_turn_l.ogg" />
    <audio id="turn_l" filename="turn_l.ogg" />
    <audio id="turn_l_l" filename="turn_l_l.ogg" />
    <audio id="turn_l_r" filename="turn_l_r.ogg" />
    <audio id="near_turn_r" filename="near_turn_r.ogg" />
    <audio id="turn_r" filename="turn_r.ogg" />
    <audio id="turn_r_l" filename="turn_r_l.ogg" />
    <audio id="turn_r_r" filename="turn_r_r.ogg" />
    <audio id="near_sharp_l" filename="near_sharp_l.ogg" />
    <audio id="sharp_l" filename="sharp_l.ogg" />
    <audio id="sharp_l_l" filename="sharp_l_l.ogg" />
    <audio id="sharp_l_r" filename="sharp_l_r.ogg" />
    <audio id="near_sharp_r" filename="near_sharp_r.ogg" />
    <audio id="sharp_r" filename="sharp_r.ogg" />
    <audio id="sharp_r_l" filename="sharp_r_l.ogg" />
    <audio id="sharp_r_r" filename="sharp_r_r.ogg" />
    <audio id="near_back_l" filename="near_back_l.ogg" />
    <audio id="back_l" filename="back_l.ogg" />
    <audio id="back_l_l" filename="back_l_l.ogg" />
    <audio id="back_l_r" filename="back_l_r.ogg" />
    <audio id="near_back_r" filename="near_back_r.ogg" />
    <audio id="back_r" filename="back_r.ogg" />
    <audio id="back_r_l" filename="back_r_l.ogg" />
    <audio id="back_r_r" filename="back_r_r.ogg" />
    <audio id="hello" filename="hello.ogg" />
    <audio id="go" filename="go.ogg" />
    <audio id="hard3" filename="hard3.ogg" />
    <audio id="hard4" filename="hard4.ogg" />
    <audio id="hard5" filename="hard5.ogg" />
    <audio id="hard6" filename="hard6.ogg" />
    <audio id="hut" filename="hut.ogg" />
    <audio id="summit" filename="summit.ogg" />
    <audio id="water" filename="water.ogg" />
    <audio id="silent" filename="silent.ogg" />
    <audio id="turnback" filename="turnback.ogg" />
    <audio id="nolight" filename="nolight.ogg" />
    <audio id="off" filename="off.ogg" />
    <audio id="still" filename="still.ogg" />
    <audio id="again" filename="again.ogg" />
    <audio id="start" filename="start.ogg" />
    <audio id="home" filename="home.ogg" />
    <audio id="there" filename="there.ogg" />
    <audio id="half" filename="half.ogg" />
    <audio id="same" filename="same.ogg" />
    <audio id="onward" filename="onward.ogg" />
    <audio id="pass" filename="pass.ogg" />
</resources>
`},"resources-voice/audio/back_l.ogg":{b:"T2dnUwACAAAAAAAAAADQFJqDAAAAAI85KugBE09wdXNIZWFkAQE4AYA+AAAAAABPZ2dTAAAAAAAAAAAAANAUmoMBAAAAKOJ0EwE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAACAuwAAAAAAANAUmoMCAAAAgzQ7LRlpYFl7VGJhU1VdZl9hT2VHRWBmW2RdakpXUMAFM+uadRuhsyII78T+bGD3AnVoIL9DAYvV666y/s3omvWAq+2vW3C9jUi7fCftAm0oQPO3Morane8NLduR9gT2ZHUAPHsxcs5r0IvsQ25rV00BEXgSO1GiiBD21mpzQRx21loauQfAUNPzg95k6XXJQA741AL9GQxX9FE0o5zj4P6EmvE52xv8HnFDrbbqWIIy0n4Oh3SuPN3L+63thMHZsYdTsR+fTwnoL9Q1pvYA3R2BK44yyNKCGh8e7xLiln52nVDodPE9UNPysbtJmccFJb8Xne8fv//mWkbY9jmGw6MlZ7XgLrLXhG9OKbv9S9DRXzdX5bqCslUyDj1VewGqHqwwuxDX2WQLKOQ0PpYmAWPtmWUb/n5cb9uJlJS6OYBQ2IHb/FKM0q5ODtcrGs7gScM7RLF8YQmg9SIE7kUsPWgFZnrBCupZ5t8Py4vnByPC7cjRciDah5q1e9GyM35aDypfyF+XQiZMXFLQaN4BE4eZWIOubRRGlwPR/E7eJicfwgEjBU2r08F4CWECLATEc1xjopDG7m+0BhBQ1MQrfX8XqM/JUlJ77tTL7YksszDNulHJkzPSj4RNZh82rgyLxUioIyXvPNMng/HaX3SrNqQLNVZdavLb+7yxwjOf3wIbbv7g3NCv0T6oalOgICBQ1fpo0AGo1mlPK2faQNYcl7cD3EW2TQBpxOeTs1I9b6I/xwYqyFWFJkCtEQ812NM+LUEzhd+B7sSO1lnS34DK8g3r/JKZcIr9PoP4E/sP7BuPbjjDXxeBv/7Nd+PF4bgKUFDT2sB0/VDW6Tau/wp2U5iLZc3xUpEvo4jzlG+9SAMNjE2Tcp2f/4zsK0nuSe4qhRrCNO5gAkAxWpHzEmItW0teXR+dSpCmwNBw305X2MHuAJIr2PUH7r91+jJOUjZ/2OhQ0lygvdn3kEDJOuWFv5UNa1lg6m7dbP8cG208Ly437jJtgdnBHomaV06OXj81MP5//4KTpajiF8ACe93/tnWxfbYVwvV0bcSvJNk0GAc7619srFDBoAmN6XKeR23suqGYTOJwZNrwSSLPhasyYihoDTodJtcG/1sm7y/asOJmGG36vegG5oMWdoOLJovBVIy+udYlQ7MKcdUELlO2PMTRbDPBgskwh+BQ3bpdzBNmuAtTupmpXBuxL1YPFsJgjWbFv8cdV+RUuwv3qvqMr/XO85ABpBhTCw5C7qaNaAP7rC9fJ6y/lq5w8nRUYyoVtNVJ+MZRivYn1/6lHsaCvRjKbLWIyPBQ2+d+oxUGIOA4Ew9Jutz6e2lNixv10dwRqalycRNYQSgcQWBV/8gBCN8yJ4uKrkEchShkLq7z0zo3y2+I1uw/Krw6vGptqtGTqquPNRJRSGQohWegcn65XgRHc5k2jnAA/stX/aBQ3/pwjg60mq/v2/3WOdqXz0b3jVD+MgHaTg/NctZlP7gddqBZ3LjeKo3+iKrDCJFEdHx+LDOfAN4XuRy1jQln5rG9a9HHnL09k5KKkMv7auQ3Puzfz7LmJOzB/wwkYFDMEn5k3DOb9BtpgsHY+J0aPCGyWecI2WiWPPNZRbO2HZSK7oIuorPM/3DAfDMFTf4OWXK2TOVAVCyeNdfWfX1Xh/BoL07xlV2UMmWJEHkUo1E/1uvovo4MY4hadExfJEBQwu2ENzxxXVGHZGNrevtVXhNtnzkOBWPBbW/tYxmfsl3rpIByaRA0+hOK63D0pF4R82yUiWoM8wevSFGMT87ddYQ4YJn51deAVJ+meg3AUN26Tc/d70otldU2eqiprCbnbjznobw9UoQE6lQRV2bFNiIoux5Ogg6YUWg1m+458oh9EJ6HRSFGZfYUVxiRkaK1dtNTpcrNG8v2xXWSKh1HYDRa9D2xuV5q70NF3spT6M1dcCBQy+pjQjw2h4C5bJIgy1NjpPBOnTI2mhvyZBt0OSvg6K85LN+I6xCnER908W2xT1apX+bIkLbg0t/CwDSx/0N9cMjg0J2zOFBDNqyqBooZbaFgmg9y8AqKR2NHdKB2RPBRg/qY+pB+jeOAKmyKDsXLt3Exmdebtk/ZCCQuurYbJqcY7J7znzjg+BD08FDC9wsGMl6Tez2myJP+XBdWAcM9E2VoRwn76hjUgS+lH7L2x7Fyneng0eRefKbnX2qiD6pqHpldCip1X9dL9qx5vog15HngEUQSn6WJ1MTyT07QtQsgJAlO9eyoEr7HGFDd9xGk5VK8IL4REzrPrTz/+KQhYXXFluyadUBniQimZ3iuuS2MNds0J6V/VylVJLSpy0S+gn3Q1Kns/Pvgp3CHGxeWmxV2CEie03nlZWKT5PK81zJ2XBkFddG93c2s02dwkf2BB1Db6W+mzFlZp2sYBGpqq64G1kJYi6nU9lEweWiSVu76867D5t1vxZHy1urOLmd/pJ/KWvHHAYYTHEbWHRxc4mCUbQ7iVHHZZmaGgHn08mB0WwI6rS7Tk1w/WChQ3A3OCWC3Q06y1cEBjkC0Q50iD4nLssaSPkEoGYw6eRuctBxs9Gl79V9AVpUdG909C3WDt6piYZ5DBASKNTr9bHXbJPhs5qlwBK8WEFm2cLWCVuNS768Tlha4iEiZEB5orrxAUN2RqxalFIsi+we5jO/15NeNKxG8uec9r5/aRpa5yA+7FAfoijfXqvWSSf3rW2o+lbS5AHUmMr3HrZcfyFgfZdcg2k4y6QkQq9+7IYwolu5Xhs+oZrvzEiU7zNz4UN1Gg+OUSdm7rg1eyCXUqqCYAFBkfiESCeD/rx8v2JbNezHkIJis5QIkg6PTU5ZK79HwUODz/uxIJPscpAvbxfNzY4SjHEwp/Gp9P5q8w6YSOfOFFWgcfHD0yJhjgwPT1K3YqFXqKmXLgFCC9CEE5wWaM0FikphOf5tisrvyGhSZlmZu3gWRA/LLHSWMbKa5QjAaagO5ikNYNFgquMWkJ++nXUzxJRDzq/02AsgclQYWz3XuUMLWn2bsOmUOeqbuZXrBDITz2h6SZCknKW50jSpj+RBAftg7Pj1iIXr26NmYjyQW3isfIhrXmeeIImxFZN8BVKpczktJSf64ao45sj0MXHib88lT/9+QT2dnUwAAAHcBAAAAAADQFJqDAwAAAD7M1KQZVVZPYG5QWkJXY1pJXV5dYlRkWFJKVWRgZFDC7Zq/1fKd5x08HAvdbZMtZ110ACqidGShDkl1gDGG6WgO4+Pq8IC2w/7sYRb1F26oTMdVYogUn+PKhXRflx05f+CQ7MBilSbZCat5KW6/4OMejY1Q3aHxIBo1OUtCKMk9oO6ioDxzF5hFo4vlxqF6e4Yb97YC28rVBGDyocWq/jTXU2NjXqMHV122RtC+fahFFwRrVHEwbBZro2QssE0s87KzJ5GmR0q4sFDdHxNm0SRm7GDU7gPeLtz5LQwBbF7Ced2pOba7kE3TLjy7mExQhgHKtgtwJV12qOcQWoS/TNttRB/9KfFlv/BeMrXHnxUEgOFLxKTUYjlQ3TnYf1C2eKpmDM49pDro4jv038WwU6nvzY5ckDtbdiQvz9fJd/yJ7yYdWALOthd0Hp5sUPqMMTzqb7jVPXjvr5Itmg8/TUG7NMZmD4qstbNtvVuktNtIncgcv+p6w4BQ3PSvYX02bOsna7X/8KKpcRoR96wb9UgWnInoY2X62h+KAeHrmjSYGWEkHNLUrWr+e7ZcPyMxyc57AnSE6VnH/lANuaqMLk+fGRB9U7/tCMsM3ClaeYsJ1gtSj1wrDQGEmmUlf4/05bepdfjNgFDL9C1XcKmtQHbmpwnhEr+xQ8jJMTwuUwpQPonX5166YYCPyxpAfucYa3HT8WI+unNRF5/ThRzKqmg7KaF8tAp9eJBhSYtF7zJFC69zi2CAUMu1NKtU3AtrE4Aecy7iT6tx37jSMnBnpkR1aaBwZr8mRmgcafeozLVbN+uW/ys7cXUKY+VsndXHH6WEYFwQiQMAeFI0m39rP8QyMLpi3WOYgJEBERClezOAUAM3eA9+1nh/NxzfnxcAHUajx7ek9r4zFSTPQOxAiv0ZyIrEPGPsjR84FGOBpvbR7xC7OJ5AznZ6h5B9TsyfbrlAUMH9IQhnHy8aRGA6cC8WRnd1pQW4nUsFfxUAFtVhE29JJ/TQzkt6t22nE+gynwGSYHo8fqixmJKYfO4asL2qZdDI1j8qnXXRz6fAeQ0jYGXeWmqreldQUMLpYzbCIptz3YLNTbGYGTCaW0hBko9bopp52uZ54kLwoMhvsZPdf4iylGahNlulo8E3dOgYGMZ970pMbprOJDBpAH9KFr3EHa0yKh7G/OIcyaLLHwsMaKGL4QfluTllqIIgUN6HJZvov1I3fyz0ZgUKY1JG6bhTq1chmCoRVFBeRvibFRlPZP3bYN1cFuMdg1yvbtkKDJTevz8BgAJXFb//zscUXNbevHLCa4EAxPrawO19y0pMAosjvgpAUN3FDHPHuSOah0KQ/kvmt92WfNs2t6G1nay2q/L6a1NxHrQPU9LvFkvZyC2VtEQDjAI8ycilhlCQK+bRc2ml7VGol8darcEAQFDdrGUmMrr5iexXTvOg4r3EKlzzHCz37n+pj4IoQtVXW5LCPQH1Q7eGJnrd6u4c9ctx2lWXzRPH+3UpkJgPgYAq1BteNr7Z05Jz5xLpOV4Vl0Pfh6RQiU/VAOSl2FDeEDGndRv/opYDE/iL07mLyu/Q99FrwbvXmkoGR0NY84uwTwvUrZf+q1U78e/cehiC4LolWEfslhZ/juZGP3tFevJVIUD8gLzsyaFgs7n9GYTCttugyzGtAi8JczVQ3MNSslUD1JxDHn9tTzvzsiVl0BGduksseWPpvli5WG9nkzOYyxBtiygqHDVnG+T0hXC589i0FK6kU3UPlTstY60esE/7bWX3Onrbmm0gQfSwz0aGYutBmFfEDKBQ29kFEy3TNLmTelgZPkqGFvhmmEcFL01MPVok/HB4FClI822odV2BKOJD/BJriO+DcHzyypsYDFWFek8JgRB3JcogYm4tmktooy6oIm4RE2KiC6qz7Gink/VDRgUJ3KVr2lDClefkyxwudMmnhMkz65vfE5a5F4Xf905CgWTtSUn0CtNGg8CwZuB+2nEqCSXFvsq8NtqQFItKyrOITU1R/DCE/nvpiegUuFjY1x16dPjdvRPCIFDdP82dZFSq9GlR5IZAEwWLaebFY2OxblHoEaeaHJRrzF0D4DcRXD48U8XXJYMz++pNxtuLraVTDV2A9M5Y0M9urskDtAXgklQTM9PzITKvVbNA+4aNtOu7IiDsvh+i/X0f0hBQ3guf9jA9dD/IVeaco24/CBxTHPmnMoxiYfZ+lZmZvBKOL0A0jomtTCyl+fRRHsvuyi0urAJD+KqTGth69qMNau5DwgjJGmjY3EsjLvmTeAQZULAmaoTgUMnvmnn1klWl8rZGNJbvjDSisMfCK5ymWzxpyAZBa6lKasyibUfV6uBkH0UiyZ35K2j5YxxXspMTZ1Tcd7dASp7GC520QI2fKamix0JT8eMxE1CCYAqA9XWaXvkFXd8nAL0GBb9mAVszzemwZmdrWDhn7cL8t5aZxYQuOqNVuaWPQMSjEAxqqVVBEZmS3aTuQh/C+Owpk6uGJPNVUMI+B3sidhDmf1pJUuzXTAHLhaOyrbOwYwDq8OGZv25X/XF6xG50EUr8LBip21rm0isbdiexHWP2k7P3XiOu75Eyks7K0xDysffWioJDk6bIyeuLUFDL22wf9r+hOrxWcFb/pXuR8L5sSQKWZ+iMsnn/tlysZltS0ZQKik/J9ioGIYwC8vfLPu9OMfA4VwztvSC1kVaCcy3g4Dwd4X5Bfjho74vIFdCbPeXZXvGI/rG8c3D4dGcx4iRQ3F0rOdvoVdd8yoHzCD+LEnwD/a1UG4J1jM9lXC1j7zqZsl489nlPaObtN9a1zyQDgj/Bb5q0r1m2XnzeFFMqPcFyQz3I3iUZ2ihv+U/HWzB1fnG01UoKeizYP8YDOoBQ3iCQ+5UfbqA1B0//Ky0qQUiLm7l3wr1MXChyJR3k7HIcj7+tU2in6zGWmKlBvJMkAOorg4Nt2KGQo4bvhH481/CHvE3zVnDrkGpB6zDwm565XOE+2fTcmEHw4ioqOtiRrdTwT2dnUwAErNYBAAAAAADQFJqDBAAAAOR4KRENYmpOSWJqYlk9WllKNlDeC/bDEA4NK5Kg7g/a43TCSI9KCFBeKndDUfFS4GZrf9bsO4iOwbsDhd5lNSqn+cJ4WdNw3/9pd8tvDuN5nZ+iQDLCju/o1xpDWJcWI1DSPolQhDritI7dpt4bIBcix18TUNzE6JDi2ISkpUJ64NofcJZbdZ1s3Q94nEIF5rC60VHj7r4+29Bn4xeMiNZwkpyO595UmDtI8o7qguArb83xcFAnJNDg6rj5a5/OBic8rdR8hoGe4SeGmNlmKGGeVZEx4dZY2cRBGE3c/lDeDybNowVT/IlBvXpVyqyfbU39uUmvGxOkFTvSbWs7nYLLC/KXEGHU8u/F4BzBuXdBZUGTZ426Ib2Y9xzt5JuN8Vxr6QXxQBars5rdLFDd+4y7LUH2lOo3Rpm1kZ0QEckABtNoeOOQhIAlWYIrkUdY+gDIwVl9liVIRj20ghgbtwSTFsvH4eM1Au7OhTQYZokOiW7u9DJQ3f2MpKA/bngTS0bM5X4EMZN2NOH3DdlT0f3n/cV4vjFdB7F6Du3OzALAkQxDrJu9Pp7lw6dvGXaceKHfXbEjOiMk8vN4bn/ypus+0AOhVp4c3pjUdFTsJS8B197ZbRafrFDeT4DqhQY8bD0vfVlC0Eg/Nt62zanb5iqZ6u7lt8fNQY2x/z+HedLkg9MBxv3u1Hrt15GpqE4utWMK9Y8SBcQBi4TQm4OFNR+DJ1gco+0Pjr8pwDlCioxwu8+rjCwavmb6RRDMUS+DuxBQ3j+2Z63PO44f/GVRTscs7FUDzqjyUVsu0MMpc2gR28IIg1lAS5zAHT4aHDux4/NpgXmipZXw81CGYXe83AlkWqiOjccsrLobo/VN0m+d6E4oa2RQRhmIUzmfD+qdxYn+fFDL9WsakINcFSkTdojFdY9aI9Hn2xJunmXyQ2w6rsAbTygv0F0BdF6BxqWY7X1ikBKUMx23tI2dO5MUTvD/ThCU5uXABJxrH4XezmEdFFNHrrhwIyeeccogUIL1iQDK/zwGu/f8wS7iZs5TiFZs2dkdMQ+yOmQ4lFxdjGNUAZ0xo4IKsmjAqr4oX4joFR8yyRAMZ7ahsFDBWmcwl2nA0ktPt22X/sBkn47teAk9Vs9+X1J8tnsAk0Tv6bLmbMKPqewfvpQzUxn1wE/Wr9+ScLp+l40hchmaFOkhO5x7eKT0gNA/mf8uWx9HtEbva1sqiFDLsnzyGEzec2S419DQFpxK6ymFu4i+jXF4hezA2hsNBOEqTwc4RnQ3BMalJcMNqBS8Nio9P13/zFd0EUatBHavYDtgl14lXxTUs/YNln6hlVdCRnnJ4e+AUIm5zRG6Elnzylsy1F8Cp3uUaKrWkgkn0W+UkXZkrYZqY35BTkZ2reBRIr9moUh/E/mD50B5R5ce44ub10CX12Zg+zVrq71MNFRQAtWZh80JAnMFo66WyEeD3KQvTj9esvFWcZxJJEnG7mHIUE5vMRtTxohDqDtKDo4rq/Tdk7A="},"resources-voice/audio/back_l_l.ogg":{b:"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"},"resources-voice/audio/back_l_r.ogg":{b:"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"},"resources-voice/audio/back_r.ogg":{b:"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"},"resources-voice/audio/back_r_l.ogg":{b:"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"},"resources-voice/audio/back_r_r.ogg":{b:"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"},"resources-voice/audio/go.ogg":{b:"T2dnUwACAAAAAAAAAAAV6CNNAAAAAJ1tqGsBE09wdXNIZWFkAQE4AYA+AAAAAABPZ2dTAAAAAAAAAAAAABXoI00BAAAA5egJzQE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAACAuwAAAAAAABXoI00CAAAABFxo6xlpYFl7VGJhV11sUV5UUFZOTVZSVFpcXWtOUMAFM+uadRuhsyII78T+bGD3AnVoIL9DAYvV666y/s3omvWAq+2vW3C9jUi7fCftAm0oQPO3Morane8NLduR9gT2ZHUAPHsxcs5r0IvsQ25rV00BEXgSO1GiiBD21mpzQRx21loauQfAUNPzg95k6XXJQA741AL9GQxX9FE0o5zj4P6EmvE52xv8HnFDrbbqWIIy0n4Oh3SuPN3L+63thMHZsYdTsR+fTwnoL9Q1pvYA3R2BK44yyNKCGh8e7xLiln52nVDodPE9UNPysbtJmccFJb8Xne8fv//mWkbY9jmGw6MlZ7XgLrLXhG9OKbv9S9DRXzdX5bqCslUyDj1VewGqHqwwuxDX2WQLKOQ0PpYmAWPtmWUb/n5cb9uJlJS6OYBQ2IHb/FKM0q5ODtcrGs7gScM7RLF8YQmg9SIE7kUsPWgFZnrBCupZ5t8Py4vnByPC7cjRciDah5q1e9GyM35aDypfyF+XQiZMXFLQaN4BE4eZWIOubRRGlwPR/E7eJicfwgEjBU2r08F4CWECLATEc1xjopDG7m+0BhBQ1MQrfX8XqM/JUlJ77tTL7YksszDNulHJkzPSj4RNZh82rgyLxUioIyXvPNMng/HaX3SrNqQLNVZdavLb+7yxwjOf3wIbbv7g3NCv0T6oalOgICBQ1fpo0AGo1mlPK2faQNYcl7cD3EW2TQBpxOeTs1I9b6I/xwYqyFWFJkCtEQ812NM+LUEzhd+B7sSO1lnS34DK8g3r/JKZcIr9PoP4E/sP7BuPbjjDXxeBv/7Nd+PF4bgKUFDT2sB0/VDW6Tau/wp2U5iLZc3xUpEvo4jzlG+9SAMNjE2Tcp2f/4zsK0nuSe4qhRrCNO5gAkAxWpHzEmItW0teXR+dSpCmwNBw305X2MHuAJIr2PUH7r91+jJOUjZ/2OhQ0lygvdn3kEDJOuWFv5UNa1lg6m7dbP8cG208Ly437jJtgdnBHomaV06OXj81MP5//6Vz1mD0J6gs8x3wxXo8nkmgkHXacJFBAQYUTgR6tChUx+o4OqBQweWXnArFN4J5nOr1LTdzNNMTGamvvWtHD1ecq0E0AMWApxSRmiZUh54OPldMQmEnmxgLIV3lMyOyc5N90ndcvx04k+kGCo/t97v9U5K+1/sIZiqCp2CbrHof+PhQ3a0+e/AjgOq3/azJGojV6mzeEWDuyqJEOqrS6dRKCOTPmqzGxv7n6L6SozN1t+OTYwonl0i14SDVcuv7je8jyQubEar+cRzpqxX4BySpnPpl2mRGTcsmjNZMFOYxLJ62Ou1Zme+15queuuBQ3iYowycpRBaz5MTvh8l+9oMXAuFpKFXkiv2fskbQtOHuWqoZowQj9gMuKPlOSc3B0sIb7IcY3AQbdrfiDsVJiwWIxF/KnhrTR1Z3fXKGEJBQ3jsVlriR8m38CHJ0vURwZGb+8jbSGipCTayg6LLBmqlUHQOux7YIOZRuXM/H0jqo73cEfremhjONqw9O2e0OLpm7WsMlju49B8LaKqVV0h9CjHAKbZoc74V7IEZAUIK7UgQqcmuCbGYQE8Rt51Le91q/omMWt/6bSJfstHQAF1JkwNbb6BEIOQ7XxpY6fm8+u2HBw/MqohgcvlJejoR4M93oGOXiC3Bpu0kKFxQpP2+AUMIPCAGvTasxBpnEmfOqZ2GwwkT+hGnGyX9uElFBhiTFy6Jx5OTUODgDspqSn4LHJOA/S+ew8LAcbFx7/Ja/JfDM2Xot3dl5AsHIlQ+VozBQwrGK5cVy6cmZtbNDAkA+kgIcqvLvCenuSPlDLr/rV2E5yy/pBB3WQ4KoVdY4ZqrFPzqQytPNyv6eLSaEFVbGH1J0/q5yqs8ZeWeEMknPudBOOZ/IklCL2xmgmuXCR3AX3c8+s+FpW9n38xqvtBoVwg1oEqAfX+bMbhNy87aFHNSQTkKmrwNVdLahTXFlJn1sRAVGMahkvSfrR+ZDpM9skMxLoFDBjDVB347NpVVvEor25o/VVI/vAAW7DrjvOCXIpI++Ujx6aMjXdVdFqj7j9qlsvCjU3HEnUM0Jc5ZSmRfyFLFOvAIsAL9QTSey/PyQUN5dm9YbH8RgiIW+z/j5P9B3pHFjVzL0AOO5yGvVjxg0GKS4W03mcBTjiWZrNdxeuOc5hJHtHrDb6Zr0idx7Wh9HcEB9KT5DwGiaO9PfTRNiqJqxm8RQ3f2dtXCddG46rofLr6Jf9weCt+ukYLFEaYaOcrizXNGaCoX7s+CHTHsKywUSIyU51xEephq6bHS0K1D3L6Fp8uyyPx1ayfCqL46qJICawV9AUN4A0Za8VPHHuhoi1+KswHyfVuZ6GZwgc3QEksys24o0SGPwdFgHfHssgaZC3W7dJ+LiHnzNW1tONcYB2xRz46QfibtQzCXMXpw8mXU5ea9GczEQUN4TszAD+vgJKD8DkoCmO94gJagqTgvs4SqplYAHAbOZ0MPK/T4ZCB8aHuOJXFm7/eI5tMZkgjHkgezF4dibC5hEEToiLy8KiZw0WzQxQ/2bjvqjMvPj0mS6UN4hVcoV+lQqmveGP5B8hYckmu/NCn9Fw9X53jheAMELjq0aQ2UGuaBYr69+QZv6aEUgARQZ+Ulbzi8tXzVRL+41/YqFoyGRj0s4TjOtzGjgLVuP6ymGLGLcUUhQ3fqhfbWcudz6BLxrbSQB+K8Rd/vj8JO3OjOx6lpww0ZMznM9yMNI2/WrxcoXKS0kYcrPKGpgI3aBduQZDMysdgBGcm2RQ/MJVd34ScZ1oALAZsWFhdlWHgwCsFBQ3NZUYbd8ZCW726xvIQx75QgDXVJKItkXzA7VOX+GilzS+hcYXU+nX4Uv0nhZRtEoLFzd51Xwl0vzndI0vCFFfop0Xh7Ma2o5HvRSGs9S0GKSSPjyB9nydVxwnxTIzsYvmQ49SLgCJOQeT1DCh6wxUMKTMXbioWp5nkoSwNWdvhS9vpT3nM3M/d4mhPYJFfVfjBf77rp7G1pPhKdK32VknxoHYH6lvdCvmwl66wSAxE+oJE7A8o7oT09nZ1MAAAB3AQAAAAAAFegjTQMAAACaWmTEGU5mYGpeWWBNbFlkaWJcTk9LW2pHUmNYV0pQwqbDNUZXtrSLhgAJS2KrBKEGGqbggWVwOTciD2l/A4MJqfa0Qdy3A91QdlEni+VeCccfNk4c0Stwekl95hNO+Jf7hwRtRkACTpx4ucBQ3bt16pBnlGSgu1sdkBSh9nEaBz36lK0e1ZZrwlmFYnfPW8uG/beVMfLM+Dfz3pIAlUO8Kj68QnMAcvjPO/JLxD+Xi2EvGvV9hNHsZ0V8iVRuYmnk7pi+MRUYYWf06NFDkR9ShC5Q3DfAPaCT7BwoFAHR5T1RbAJkQ39E+w8U5DA1uQl9rcxpNj9Ox7y3Q+pATj2JyjjAnJBF9XaP4Z2h4jcXGtyxngImuLyzYLv6iAjmgOIi8gBrP2TvTsIRxH/6GyRHG5BQ2+6Hp2Kk68pPpyxpo+rrQNnjHtHuRgVXORALcCtmyiXsGVx7F4/L1cMnVctr8hiZSS3P1MAXUwPZ/NKgkfG2Gcl3+Sb7ufltYJRsTFruh9WDGPId+PvZL/3o34g9XJKWJvZpE4ZQX5mhUMwBRQboAmpezmnKIJcEoMwoLJZcmPa2o6eX8xSOCOiLFXW49qyTPnfBUgZWdelOHCw0kr78jIYqR2cpehtFhvqbOLofrQuScxl844B2GTWrvlXNsv6aCAvm5wCfQFDMFXG/BZJvbl665dkYCBtkDWiOsINWxH1IuxxkkULDzORIIsdH43uqcpENl90xIu+0C505WJyDUhCssP8CgwH/1CpPBQySIrjtYnSa/YoKrIRflP0ifCeYUN5yhj1I9c1yE/R4812OQtxXopcoXJgde3CLC8O73phz1htZ0nd4DEvXWnt3T3ukz81B5UtwOfXas6eCLa9GSq9XXpg7h3AUONQtmJ5FxWsxOdUiZ5r+Rlh5kjPKsYGgUN32lGCDIGKsJVykfFnPQgO3xl+0uDeVQopRxzHvPFHSLSRIEgMur930TZMUzy3aQQ4uUpGz3m/nrgPw5hAF+75GXAzaWI22V4MwJ5JQ3N3Mn+npu/GO+sHFxPK/AP0vtmvELB9k9tSIoYhlL476eTV3qek9mnwJMuqvDpHIFDcGchQaMp+jic2Vx+Fa29gsMUjAj5Q3QEytUiYyA14PfRPZnhDnThFrI0IGelk1sVpOCadehn+XfYBQ3hO3JQy2g43BUX3r8e8xHKnJjX7ADxy62zuPzJy4r/YsggIHUiweN9t2O4K5fmhWEp7azxhlwbC2wuQUzHaNPH3e5o6fnEFkUJknRVRggCvL2BpDh8S+k1DcEof3Zp+xuGrxEQvBe2OUbhdpKjMAsvm701vdoSj01mhaENoyR4yAzO72E61ssHCy+5GdiI6vaow//AJ1wkxXRlNCCI3gIsYOd7I1D157pAIG6CO3P+41dHigFvYhEW1YgoBQ3gpVKP6lVgGL/3HnpTfWG6J3ixHIwkiPdZc3TljsKiNhJVaJsfFUcDNuJ3KEJcTtQR7aX14twYMiVRtGBLC+RaatlWAdU7R3i9rTpR9bYr1JAv6ZuqWG5oCEBZ0soHt2iV58UhjsDyBQ229cf4xSwNvjAEYIQYyPn+NcKY4RF/IPiJ2/Kszl6d7VsL6B0hpgSfSjYjFvIVNho3pQFWBEXXiw9oLqXkMyQ+BA9eSl5dQjaoLcqMULDVvvhmjoje+K2MTXqaso5pdMgFDcUmGzEKDBpzA+kCJoCHUmvEjulfxPCUETwmmZZiIEevmZwOTY2d/684t87+1SHT/mUIUmjjq2W3h5fxFJz/xXi6bEPMo4TOtUAzjVFsa63pzUzHqTAJM0ZFaxUNziHwXsN5jlxZ6tCVaGQN04EN3pAPPIZl4oKMJ+doQEnV51auCXrShRlidx0wVM0bNT/Bnei9e3hgowDvfxCi3nJZmPMhImZyBxYiiaUN1FzsJSSt3JBdVGEm+K3VeYv+qs6eOLGbubMnzq6/C7mZFiC5vDW2vfjzXLYWM3aO5F0s0fKiBFT7UclKzBUeEtiuc++/JKovwM22LK4FDdRuCkDM8oJ//FgafUr9aUrEdgMKVe/7xjjq4Fu5Z44o9k+vHS0MLSIPPNb3pmoEyXPN0OBmpuKxFTOOHOO23N4xLYoCn7V6o6YFDcy9k9/nEN0hlkssSix85KJgVtEp/zHWGAh0+oQq9txgeP9hOBiYMMP2og/aty7rVHuErD1O8E2LYInDO6hGO6anzTvB4y45qEjxc4FxUFCQfuAr/99Zbhuf1Q3g4HnwpQN+r1vr7C3X9FJFqqrNCiMJCvqXG1J7Kg6ylkkMoRQrlVrRiSZUf2UH2XM4eXRz00qc13Lrii58vGAfpEb7a95D+mWPxE/mjfIfYb6zaG6IgRIEQe+cjxsJnp/55WoYd9U7o8UAM2rLJMnutmnxsPz7rfyiNELU7aBrroJHb2I0S0rIjiy9IgjGxEK+sW/NQ8XlzYLfdTKmDonUicS4vHOREnnmXMQgi7sH5QQxT6KTb+520zRubN70X5j8neFj3EfDmUrWu1joO6nTb4dCbCAmqKfbuthnfxwkHUShFaiVceiFR2SECTCQYQXXEbE3DNVajyUCNhxe/YMrKAUMun/0VuPsqEGYG8NuCwNfU1p9Mams2MggIEl/+t+KEQEr+8ypxt81qpDYkaue5V0j30CZDV54xOSm5/BnUigbzWStzZz8hcAJDfD5RopydDLgCgH7a0ckGN+6rRUWTtsT65UMwPx62QtK1o9KEdSXS1OQHt362e+jxj6lSmyxUm4IWXTqKVRI/ATCK2s2WPDM1WXMb8MYJ2J4rtV3Nj0iqi/kit1UFWdCZCXTWmfDVjVdV8FYLZ2TcQQFDC0RTgLRf46yQcfFzr7tQQqzQZmJ3K72AEHv1u9xJ69+PRo6UaRINS3MJ22dJ0y2y+cktUWx5osvCrx6Z0VVevPedr7xDeESnme4JdON/o8IGLmXb5QFCJ8WTZCeCc/I4UhnOggKerfKyGTnlwLAjeLKNt+CWfkgIYSvQ5x3eUecqlJSaDAaEZX82NTQdsEe5qj3qWgBbEkOfTetKKJs9VT2dnUwAEvnwBAAAAAAAV6CNNBAAAABWCHM0BOFAC+SBswA7XpjxW84MOa5TOFGK9f5YHh31OR2QJv7Fnv5TRcDpsajdu1TrkjVhI380TRMp8WqyA"},"resources-voice/audio/half.ogg":{b:"T2dnUwACAAAAAAAAAABpgtoTAAAAAKnlPq0BE09wdXNIZWFkAQE4AYA+AAAAAABPZ2dTAAAAAAAAAAAAAGmC2hMBAAAAM1TsiQE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAACAuwAAAAAAAGmC2hMCAAAA65NA8BlpYFl7VGJhX2dYVj86b2lfXHBgXVddVE1JUMAFM+uadRuhsyII78T+bGD3AnVoIL9DAYvV666y/s3omvWAq+2vW3C9jUi7fCftAm0oQPO3Morane8NLduR9gT2ZHUAPHsxcs5r0IvsQ25rV00BEXgSO1GiiBD21mpzQRx21loauQfAUNPzg95k6XXJQA741AL9GQxX9FE0o5zj4P6EmvE52xv8HnFDrbbqWIIy0n4Oh3SuPN3L+63thMHZsYdTsR+fTwnoL9Q1pvYA3R2BK44yyNKCGh8e7xLiln52nVDodPE9UNPysbtJmccFJb8Xne8fv//mWkbY9jmGw6MlZ7XgLrLXhG9OKbv9S9DRXzdX5bqCslUyDj1VewGqHqwwuxDX2WQLKOQ0PpYmAWPtmWUb/n5cb9uJlJS6OYBQ2IHb/FKM0q5ODtcrGs7gScM7RLF8YQmg9SIE7kUsPWgFZnrBCupZ5t8Py4vnByPC7cjRciDah5q1e9GyM35aDypfyF+XQiZMXFLQaN4BE4eZWIOubRRGlwPR/E7eJicfwgEjBU2r08F4CWECLATEc1xjopDG7m+0BhBQ1MQrfX8XqM/JUlJ77tTL7YksszDNulHJkzPSj4RNZh82rgyLxUioIyXvPNMng/HaX3SrNqQLNVZdavLb+7yxwjOf3wIbbv7g3NCv0T6oalOgICBQ1fpo0AGo1mlPK2faQNYcl7cD3EW2TQBpxOeTs1I9b6I/xwYqyFWFJkCtEQ812NM+LUEzhd+B7sSO1lnS34DK8g3r/JKZcIr9PoP4E/sP7BuPbjjDXxeBv/7Nd+PF4bgKUFDT2sB0/VDW6Tau/wp2U5iLZc3xUpEvo4jzlG+9SAMNjE2Tcp2f/4zsK0nuSe4qhRrCNO5gAkAxWpHzEmItW0teXR+dSpCmwNBw305X2MHuAJIr2PUH7r91+jJOUjZ/2OhQ0lygvdn3kEDJOuWFv5UNa1lg6m7dbP8cG208Ly437jJtgdnBHomaV06OXj81MP5//4Nc19yR2olojRZr+KJq2x1zKZMu6ABcDR/2pgAfhJ3XTu6dCLjNoqCoSV2eelDCgn6ZUbl5eXUBoD5XHoJB45ncA9Go0zYEpmi6rXg8JYhpd56s54DsL7hV0dbbBTEJcBdCPkPHOoFuReIqHkNpG2KhJIe5dqwt3te7dbNrAhY6AjVt1PIzMlf80zR94993tvm++ShQwval4/kk6my+sjEgSFBwFPsaEsFAxyTOzuKLWP4o9S0sxEp/n4IbpBOdWHsL+baDFDH/ZmxorlbEXduv/9ncvsX5EiSNTKyRcG32nmjr1htTbKA6527MUMwks96ARuYs2I+0+cq7u8QMr7Gob+v5VzEuqFKVCIhSv81kXUOMFJXr2YfWCpgsUJRRbuk69cjQ+LN5FIleep3avWtKGGIp+0cDbcJLafC0K8HAWoBQ3f2GgdGBObEpJs94J/k7z1z4v5xOscQsEvjp3+lxMNalcfEEwLdcZPBuDwNhRYcBRRqsDBihZOswQdLdf1BQ3bNo3s2j3YDb8TZrI4SIWj6eArRlzKZVpSKlsGWi/Yb1In3AYS6UoUP52VkgZVzBvk5G/mPMAwcgUN28jiT2u/Hfyf+UFjLg5WfI91ePfQhQhSq/SD55F/HJTM+iFZiJObdrxT3JN0QI4AZHId3UmdXy4PKcphDpovesUIAvrD9tH1Z2kVrYRDnRk2WoY0UrWydUrDqfy2UWkObhRKjeHwVFXdGn53xIUN5DZU/on+7V6wbdkruIyhfQUGdTtfl2YwWWpX93Lifm7Sr5z34o+kVEJWW1V/J1bnV2kuk6Iy6/6q1/q/J6HC0Ef0D8qXF8HA3+sT74bl+c7NIMHRO/LEWQSQIxU+U7Xeqnhrky0ChAUMwgDP+XK8gT5p8iyVF19E/qNflONl1xU4TbzLnHF13a6tJ1zvimMYlqATGj0yox7KyUjm59hRfapNzUBaqJUKWXHox5KTZtjowHZ3w9bYbtoHJXdlusB/uYS5RTAPBQzAzneuj7fkRDv6p7bPUAoIERT2WjNdHtoVWtt8CuSyUtplc/CCPm429QgJ7EQwFbsQMLJikPi9X9q3pTjsQ/nRhEYDtG3lP35qcG7eXj+WEZBNQ86SumD8JNoFDdiQDlM7VmnuU8P5EwLE1zgyDs7uOxuNUKHBdq01r/OhRKFM0WIFaAjFHwW9+dzx+I/TuOS8BxL3oQ/j/qYjkHZ+qkuIpbNJi1kCKw4e5b3ALME8Vl+sfVlM0bYVqYpKbGISRKj0G89j1q6BcQeVJQ3f90oNbFsAVo5K75HWsBRZCBbzNCWC88u3Cv3LBeZqhIATBAnkQgwVgXvF8gWKCykXnsRTB+GI/HxrWWZCNt/p0VGoa9RdPkDh/oV26Z+z/pHihW7Avm+PH5n0xg2WZQ3bowUJPYDFDY58jAiodWg3xfSN2p30zRXxRzd51sdX8SMO7Ki4QXXBxZFQvo3EiSaJfz/aieKF+GDMbTJ60KEgvVueVyoASiHL6Q9fU1lwpJx9lnPbjQthws5fBQ3fvyT6wHeTs+b6yRJ8FMLYF0r8l74Gzq1x0mrhfruuUM/lFmK8hZqucaat5V2m5ZuJaBrMQT0+5w1tpUu5xOZZeNmese+HoFKZCQ//j7txa3ioHPvihQwl/oPe7x2cRzFjqnmt+qvLBKg4LByWGwgPcKRwgVXSBs8MbCbcGbFwvOwHHE9Tn3jcc0pSoYztvExavfZJX1ilUgIM6cY5QAd/2rb0f3IHx3cgkN/clM07J2fcBQ3kkmOtaXzdR+nFsD+UABaghCasQHzUJANBJLsECPzMeT5eICYQg5XcV5acUiEdIkUxINqV2g8vblJSjjvBEj/5Aof2oz03sZ40bIgmr0XRNzeIBQ3f4nIs7BPj22LjLsi2gR0cSp+x4CnMfL7wnGXT4a09AD+4BJ3Tzi5LlnHW9uk6cvoPhs7pLX4oPyQR0c4rGzHKe3XuQffYhtD2YegFDeC/0a7Btf+BvVRY0HJthyuRrV0yQUAlyEcgHhEHm0d3Z1AOBUG5Knfwf0PSOjvUbaH6MsgmLAb2RN3pfNN1X+/nphgh3ShYBPZ2dTAAQg/QAAAAAAAGmC2hMDAAAAEyhInwlEUlpuZF5RTTxQ3bqhvjRItEARNrpAuRFYUDYwbfHM7XTjgW+sExppf1RjQSC4EcKeRUqvx4WBzrmPjd0uze+sUGyBCqGhH/xZmyqbSFDdRu7DC9zgYKOiqOX8g3aewZvww4B9EDyXMZ3hKWZTXZObKsjYBvA/z1063FKJBNJHxHvY3rgSt8SFCnajtwGrngcfJ55asQ1rL/zIf4UaOdZQ3Ubuwr8aYGv4c3yE9QO8ILhQRxGlEw9KmIHkRsIUMN+wBG1PnnBdQGw06QgiQwgh8e4+CnIoF+TF3lfureKDCQj6xOeIiP5VbM1NrUqkecLJJsELxKipD0BQ3f+BKX3jv6aenS95KGt0BjYFiWh5vScmDJ6vqJ+65li3QZtG/ziiLOrXz0m2DvrFG2H0y7PksODglW25WFU7cuXS6uT0SNYS9ZnVHa4jgDkJEYWBB86J6bVoN1uPSIS9jdYgyEr9udLCYXEdgFDf+7jHjq0ETufX0o8Uwsj597qayaoInn/9YsC/13aCIyemYZfu/BE5/kKwqfuV9cSFYhUjqFVRwwZSaqA5YO1OWl5jTyR8LsiT5mslziDJaFAcldVzqGpyOtyHVy4sFxxD6IBQzAzio9Blq/orI2HL4y1MFqjMWhxniwZcLxkh2TpCNVFW0w4LKs95JChc7Tyeong2YxaMFUKxyK0aPlnVM4sx6fPRyyVLjqujqql5TnYgT9FQlRgyKiBtoMnnXVN4UIuIt+SYbLwrnyHrr8yG1ImMXjgTXfoLCjFMonpJbVrVmxQK9TTcq8epcq9CZksF+b3DExu9JjkQ8QlTah37PzyYQJdh/64hPrUy7diXohMgUB+4ebmjCXuRlMJ1mAGeFiVV8VsuLE4oeydN21eEkIavgQiAmhuiPyA22gX6cmZvEP0xfwpek8C+5KLiI8ZaZ/b3U/bnxskH8J68AGBQHtZ+Sg6VawI3ke5aL90Z70HfpqtE42pRAnrZu7ZixhaRBpzYhzMPk1Y0ORFuXOWHM5oEMWSqJ9xWeIA="},"resources-voice/audio/hard3.ogg":{b:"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"},"resources-voice/audio/hard4.ogg":{b:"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"},"resources-voice/audio/hard5.ogg":{b:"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"},"resources-voice/audio/hard6.ogg":{b:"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"},"resources-voice/audio/hello.ogg":{b:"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"},"resources-voice/audio/home.ogg":{b:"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"},"resources-voice/audio/hut.ogg":{b:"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"},"resources-voice/audio/keep_l.ogg":{b:"T2dnUwACAAAAAAAAAABfVzfaAAAAAN0WJS8BE09wdXNIZWFkAQE4AYA+AAAAAABPZ2dTAAAAAAAAAAAAAF9XN9oBAAAAcvkcHQE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAACAuwAAAAAAAF9XN9oCAAAA3tw72RlpYFl7VGJhUFJcY2daWFpmPlJhYVpkYWlcUMAFM+uadRuhsyII78T+bGD3AnVoIL9DAYvV666y/s3omvWAq+2vW3C9jUi7fCftAm0oQPO3Morane8NLduR9gT2ZHUAPHsxcs5r0IvsQ25rV00BEXgSO1GiiBD21mpzQRx21loauQfAUNPzg95k6XXJQA741AL9GQxX9FE0o5zj4P6EmvE52xv8HnFDrbbqWIIy0n4Oh3SuPN3L+63thMHZsYdTsR+fTwnoL9Q1pvYA3R2BK44yyNKCGh8e7xLiln52nVDodPE9UNPysbtJmccFJb8Xne8fv//mWkbY9jmGw6MlZ7XgLrLXhG9OKbv9S9DRXzdX5bqCslUyDj1VewGqHqwwuxDX2WQLKOQ0PpYmAWPtmWUb/n5cb9uJlJS6OYBQ2IHb/FKM0q5ODtcrGs7gScM7RLF8YQmg9SIE7kUsPWgFZnrBCupZ5t8Py4vnByPC7cjRciDah5q1e9GyM35aDypfyF+XQiZMXFLQaN4BE4eZWIOubRRGlwPR/E7eJicfwgEjBU2r08F4CWECLATEc1xjopDG7m+0BhBQ1MQrfX8XqM/JUlJ77tTL7YksszDNulHJkzPSj4RNZh82rgyLxUioIyXvPNMng/HaX3SrNqQLNVZdavLb+7yxwjOf3wIbbv7g3NCv0T6oalOgICBQ1fpo0AGo1mlPK2faQNYcl7cD3EW2TQBpxOeTs1I9b6I/xwYqyFWFJkCtEQ812NM+LUEzhd+B7sSO1lnS34DK8g3r/JKZcIr9PoP4E/sP7BuPbjjDXxeBv/7Nd+PF4bgKUFDT2sB0/VDW6Tau/wp2U5iLZc3xUpEvo4jzlG+9SAMNjE2Tcp2f/4zsK0nuSe4qhRrCNO5gAkAxWpHzEmItW0teXR+dSpCmwNBw305X2MHuAJIr2PUH7r91+jJOUjZ/2OhQ0lygvdn3kEDJOuWFv5UNa1lg6m7dbP8cG208Ly437jJtgdnBHomaV06OXj81MP5//4KTpAnn28YTAWM+70x4t8JnRYpRQkM23ATrNYCDZ1DBoE7w5tV59bkx+66gmOV1CFjXpinZ9/rryud1Dhb7L2TxZJK5ZeJkd69Qwhgeo3rKxy3icFZhoFNuRR7hTGBgKHAu46OfK/L/mbKNkp3EXoBQ3f7hOrYoY2XT/2iwcw1HqzDfTc+FGsI44LyM2rj8rxVqaXeWaYjqMSImZybDqzAJRuPeEW5K2wUg0X8e4tX6aemVTDL8vxEwdRiTM5kybPMyV+AhsOXn8/CWEFDcRUPOlZl8fRk8t7uceE4Az0r92IGNV5u5mqD+73upjGH1kaQdVKOkHkUQ9PUENnUu3KWB6z3CxH9Lc6aKGQYZsBziXi4A1FzT6yVlbb68C/ss+FW3D3X9Oer9npbaFN/+qVDeL2mSaoz1MpUY3OyXpepURbyeJJEXRIGk0e4LMWtwvhXq2VteXUtzfsu89GkeOKyKqNdgEfE20usD3lEAv4zuBKfGRHUThI8nQvud+ebAY6rMB7mKH7gJiHfBYgFF2wTxXbc4mIBQzBtLdeZlad0N53JiZrld0qlw562roljkCnsiKSg3HOmJUF6Afy6dV/DSqaNnRUcR9UakUTT0T5s8TBWx1IMiFgtAbi7zhrodl4xEvjL8KrhNQvNhpdZpWoBQwvdhsolg+3qrBteSxFAxzYvxcqC6uAgRYZxB8yIPk8KsIaQFexLZm7ArFghDnUD8tvJULXrEPV0e0NnjBwSpBuMciG9WEgFJ0iRLaWWg0jgvLndGqR1BUN3+3PPbUP+WnPMb9yVSf/+xFFeygoSihdI1VZGRwkJJ09rNGKLYZQSScQFa24wRR52CCCJdHuOTHDp+4eXkTxITG+V+vdBRJ3VesJvDMk+yoT05eeXsnsNtUN/zatsbUn5hcOnuVmoCfl1KiA1yR1YkiAzIRTtaeRtciGPFqi/J6H9Sl6v7meElCkyzDUCy7N47eLUuoM6b+HHnQ+2DHdQMF7vbG1NW6FlD4AI9iijxbud98IMD1uK5+PEdirAWUIL1NYZKPohtMp6wcyjOxBX9ICjhiW3kiLlNhXHvRNfjqILn80sd2o1ZJAapy7jCWhHdQWBH2hcgXSEoWfBQwdF//6nSDmGMs1hxBzCS/wB+Kbo058V/BpJmxPGAmMNGsOh05j3/Z/aiiP7ri0sg2tH5/+pPJiOnE+ylZWNdyWkHWQ5BtPqBsQYTPOOq9BaAUN5zWK2DROMVuoV9fg4zJuPQ7NsnUBSyC5Z4CL88p5ZibVYTZ8VKEZHndRnYMlqjK8kGCsKyMPnoGa6AZdbv0UBzZQ9dnUYmQJ+5sz/HzZGLxwK1IjQ+xbijOciPAwoB9FDdr8qK0aI7Lfu2f/BEUssjqQZWRl+TPAINHsynjmLkpLKhUMr20H7cT+Zz1zqx1ZxQOKxgDSyJZzA53pqVPXSkeTBA+ZbS8rA692dcnlVHr22bZkVGrXkNix6ChK+btYBQ3DS3Sj3ha9CbVe6Nzb+eXsSrogqA2+kB8VKg5PCR03DHADkpgxlAiXhMp2YpjWogUAfr4Azqu+/bVBCCa5itVRzn+FSgzEpXSgKCCX138rNiWQVwwo1HiftQ3d+v4pnJoLnUCFIgBnZRDqv9pIgCkst9XUB2VNZ21t4kP5lPywadL2wM49wlzIEjQoJl/mwixofOEw2akwusjPVHUiP0yP2fNw60H0FqF2hBlcWtLYwlQu5QHgnYBykPncXQUN1CYnpq649fZYtR264nWK/2vTrcrWMuyjgZS0a4tDljabZQXhXcUzXQR4WSF2c0i7TyPXYt32uKczs4drYGz2nMMUWNOji4gJV/NzuUsXSpRMM1LO/TqVUW+7qpxpcEgFDdte9OSMFxdydfeINlyLI5yp2jKTbO0nyLG96dTjWdxWyEDYlT0A3F11PRMi0B5uHMjoswhEGdEWFm88YB+G7MG/CP8GrW/bBi9XlVvhB00FvOlloAY+U6pfx647KI9ghSiwfmB7sPgFDC5erII7nm63HCk2rF9ObD9Y/SFt3GWUh4EbZ+VZwS9o/TaiVBamb8oyYoOpHqfxdsBNO9moHN1LiiYBesJfm8kvfTn0AiT8irlClEt2iWvYTs/NZjIFKfB/bgT2dnUwAAAHcBAAAAAABfVzfaAwAAAOzoGwYZWFhLUFtkWVREZWJoSEpeZ05RWHBmWzRZY1DC91bD9G35oGtM8yee5XC2fqfINPhYirsHbHwetOAhCjOaQkPlsPEfAERW+QMqTD/vQxwLzodtCSALsWmIt2WkSwBpTKM2x47rEFeoEVwKrG2eJarcy5RQwuaYXLIMkagcDU4PDEjVahnrTDSNCCfM0RJNh5AE69XUhgcX/CRSrlfLNB8mEDOpP4NnwxbtzCdd0Mn5rJkCh5E9+lNLP3edGQ2mveSt9Za3dbjZTjOwUN2teBM3pxPTLnRipQ0Nstjuuu+aXsDJvm7XdiZrvr3ED1O/SdNaTfaOLgG6v/i+tS31mRQmg7ZG5FU780FF5VOvprkHEURmUxghUN04i9M7JpRfVTBhAaZI5lSVRRn43le2t+pq1mHAKUF+cPi/20w8vYE8Tzoh0M57AnMejaNY9ouw4R8T37Pu77Zmac0L1Cq2byYTI9SUwJ5Q3SxDSA0iyXuLeFZZyU+rLBG6DUY6qCKGQNSYN0cxenUFM41JblJ2mTfapqn6US2vSb36Y6G1AXf1ER3NrlEy6MwTLclOULXArEvNbkZTRHKbJhjslD8H2GQUUN3H+7CMWnhHv2B6fYy7JDrEB6Ecc6g6HLAZ00hC2FPHCCUzIRvoOHHA7LU9RSvVrJaldo89NAwB0rrde3edLlhSRzna87M5SVqbRfRAw7joGQspres+9d5xom3oG3OAxU+u4FDLmpBID5pjLUNpuZcgOxWm3wpGVe9vE102gShBt+pvOWi6AavtBGnyd98imtmdgjL7nXabrPR7K3X87YAdpV70iWOJk8y0H3kPweQtW8PZeAH/u6WZOF1AUMvTc/nU0s5h7V/1Sru+Q2ESvsvUPhmLLG08JwDSYslfr/AXp7bRKlBANCih2Q7B4Aktni5Ffgkr16PHtpAnEnz+1aEACiIiiDmAEnWkzHvVn6HrUEMc23p4Z0j95XJUZ/WdCKU6Dt6xe22BDVaz4SmhyVx6YHwiLCiRujEoPKPezb152KPVRrVc95gqdBwHjz2skAZvRNBQwuIcag4InqPC7c+zGY5jWkN5hqD3raE7MSME+v7KZ9KuFWKN/NxHDF/r5yQZ+YjllSvUczuS7V1u1IqeqTRTTF3/YTHW7zYtSGwVAMF8iDaJrmH99BNa6ghnclIfyGezPDMuQFDeclBn3X348QvB/wPC99EQ4RQweV0jqxVRkZaEtu7o51LV3sINynDgTP6DkxHz0Gb3xlO53NOWzCOqR+nKKVfYd2X6+Sci/d3XYC2bGKVgXJVoFuGjGsbsaFlK2xrvxSfsUN4gsWA2MhYXHc+tuL99sV7jrx8SGN2HvaY0wxDlc4eOCSB+P3yPgai488vlvUNbppSXP8uj0aPiHsh0ZhcW0wwPWW2GwY5heGkyoNilK8C7e1Fb9hc4zZN677TIvHb+QngeEYyCg6BQglICPb4tipxCGtVOmC+RLn0Tq2IsX0nYOuUfV7tTHeFlFfzo2Ctrz1yIziGJjlYXuFsMHm18Xqq9r7MMw8181xPg0wxXQ1FQXmrIiNdYwBkqVAKPUxpskpC7takK2cxqkNKx4B7UuzEoGFqBKj5DZ1a/ScDOvl/tpmTRKET+3Ks5u7AAGC60k0ppPiuzGNLdHlDCqplxFhhiJjkzxK6vwtEntrzIx9XC5D2n7TZ0ihpj5/Brs/BzY0WxM3vGmoIqi86Z9SSEWNXRzAZhhQkTWhKLT0HG7F1D9hNsfT3nu9Njk0kqUMsMbhPUJ0Vac3ZQ3MYjnyNgh4D4ytLIgKJNDW/CJMy7STG6ghY+PJMkrGs79Y523XT/6w4VZ81Uyz4rjiXqGn/9EebC8OHGt4J2X+/m0yXolZJik9WWeZBYOra6j/OEM8+j5t4FxGkIC3ELzXZWtlawUN33a4E/7OS3XnXpQTXTmReZh1iTGl5yLm69/LfCv6Lwy61Q7gaTP0evTiqSeqUbXKVW1PDUZPlTGKtgmJevqzvbUWrQQwEipHPPt+pAUN0/r4cAABbVVK1VHdGuk9aFla+UnZAdpfSyBVlSdCpIRATfrXvjEm+vZLhXLFu+fESpQXaOzfxBBEOkxAU+2ga7SWBnQPyPqqiX6exvGcTQUN2t+26A0H3nY0fmjkJSUD8x2bsIA0LCMbYkr2m3Ee+tkJnLp0Us5SMsFNeehtirl8lbQ/u8iWs85koMWUbEneNkJzOQGYYZUwxUMIvC805/+EgM+0zE8FDeOsSTgf5wgqQjMfFMskkb7eZTGiJANLqDINekkE20WmurNGy0Xq2DS0r7mLDsJTtBQIsmA0BR4dvLmSDqN0H8a4zQc+uLIkTssWNFJTZEwcwKoRMUIRYDz+rQ2fmbjBnreB7U4jyn5sB+7t+AI2BQ3/YrZII5OVLkMz7ziXl34arRr5PoY7OcyT1fVMeSbD1wF4YB0jXZygaTY3NWBblmUOgE7aONnuG5KCyeq/0v62VKlGi3EPjJBLKPAX1KcRxiyneqaLujzKbVA+kPWCAb7e6rklxQy/ojTdYH4Yk9VnDLSYw9QftsogmI7IwAIIF5gWHfahiJ+B6TzYXQ+lZ5JylJgJpnQJYo5VGoMuXcSZswZ+RWDLajWjxEqS19AjFRrwvdEt10xGOXvet7MLbQUIL1gADzlPhDOHa6tKvag6jC8T9OXr7Q/OKR+0+gpN+fASAhjpRFcfVTAAjmIVUKQ0hUwFDBoH1yvjP6vBPA3Hi7qMzvXPrwzZzQSRiZ+7c1biorBv3baQ3ZoiT1m/Tr+Qlk8P5Yj9wLEaLd0BbmfsiMMmLIky3NUPLN2wW4uE/iP75Xne3b078zLV+iUMvFdsDyCkb25IemDvxIM15wWnbEJlz9ixp4AXO4whIyct6WWkhlk7iRQgkz1uxsrg4JPQBBtLH+tssxp/CI07SWf5wnZMGMcNAOoK8wGaVinHsTrY1jEW/PwbNcZnRn2RKAT2dnUwAEEowBAAAAAABfVzfaBAAAAIZvWd0DWkM+UMuDjEVR/xQ128nemepdfeLPRCVGTr2vaH2tYcRnitcQxxC/WYlCDBQZI+C0Tym8qPlA0rCP7IatoRU8XMe6ZyVZOcS+4/HQJDNUvMOS451vRUuOmJdSt0CAUB+AkOkvwOGCjwQdD3j1Hnmrn15+T1DEg7H5HwEhPJb+5tyJanqDVpAh8QHfKw+6NaGNsgvgTnOVOP7WxALerkUBUVAcvldrYfbRr9khquk+MXaPq3NdU/jUYgBa647gK1tSCrAgE2vj/jD6HQuPdbMoSMbY/kEGoyEkMQfRVFxg"},"resources-voice/audio/keep_l_l.ogg":{b:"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"},"resources-voice/audio/keep_l_r.ogg":{b:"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"},"resources-voice/audio/keep_r.ogg":{b:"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"},"resources-voice/audio/keep_r_l.ogg":{b:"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"},"resources-voice/audio/keep_r_r.ogg":{b:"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"},"resources-voice/audio/near_back_l.ogg":{b:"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"},"resources-voice/audio/near_back_r.ogg":{b:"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"},"resources-voice/audio/near_keep_l.ogg":{b:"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"},"resources-voice/audio/near_keep_r.ogg":{b:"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"},"resources-voice/audio/near_sharp_l.ogg":{b:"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"},"resources-voice/audio/near_sharp_r.ogg":{b:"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"},"resources-voice/audio/near_turn_l.ogg":{b:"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"},"resources-voice/audio/near_turn_r.ogg":{b:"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"},"resources-voice/audio/nolight.ogg":{b:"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"},"resources-voice/audio/off.ogg":{b:"T2dnUwACAAAAAAAAAAClfoY+AAAAAIsDHkQBE09wdXNIZWFkAQE4AYA+AAAAAABPZ2dTAAAAAAAAAAAAAKV+hj4BAAAAKbH+2AE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAACAuwAAAAAAAKV+hj4CAAAA6CNMWRljV1Z2cnF3eGRmUzJdYFtXZmxRYGRYSC1NUMAFM+tdA3JEt243477lsOg9xaQMyeF/rXPx3IKY0c+4bX+akoafFGCVweXn6IvKaJkwSxCrHEarLmU/IN7SiiD7Jc1DkkRD6t/WQheS8QsqS2wNW41SA6irmpdwMItvxnLAUNPqy31/GPfUEZdGNnMPN6CmujZoPrBaYG5tPmSdpzeea7xRwQImxKWmhJNSQndE8+Z4GAgor6VZkWLxvegy9YmpTJewCmCHo7jiZLsx3CO5/s4V6A0EUNP0F+x1f1U13pFDzuqCr85CumsnTiu+ST98gdBC7Hxq4ZGa/ATiUddKyyeXvLF79aKUTJy7TYH8SYIzAeXnVCacv/kL9YA+o1HQLfVS2Ci+YQgxwbpQ16ulf0T7VThFQ/3gzeKGqwPb3IU/Ml37ZX/5HXALemKBO61XEOXDiHsW/RtnbWt3EqC0MrtoCJRIjw+f9T2iOdPSHBV4YCKmJD4XZhHRnGZ+zghazv/tsKamSiz2gK/xHSTaVJ+3E9RiDxlviNkw5CaO1i+AUNWYHnfTTtWGU5kVmBM83Okz1NTl6lclVHSuWH7umcU7j0SP8FtgqIYcHUkG6GwFXGIZY/CMcl+vvAeiBoQDbkVzGj2q3wlfp71Oiivm2AcC/k2q+uR1rvQexw/g4in1Nl6sN+qNoxo4OVW6HSF8FbDgUNbVpfXV6rNlNZFp3wj6ha5JtloWyhDxU4jY2kzO5HsqyAbYWvz/qjIqn3nc4CUTXguZ86731nio/dIpCuY46lMttvlqBp7upQC0d6mc0o2/NQTyNYN6yHwqvs4RXvx+2VNK2t+f/m/NzcH3ZGpUdOpQ2mHVMiKh1axztWCdSSt6Mv48zTnMUy4fcD9mKQX4YSpAItwerhcjOAs2NozPvU4xOgz17WoWG0hJYBBgqNlCXVlGMS+oAg0AWFRo8dtllBoRTrvzDvrpc/t1hhRRXMLyOgYNyyqHZQy5ySQTutERsftjN/gIw1DVp6rCGNvNwJ6HhE3Ur3Fx+U1Qjvj1da3LrkGB5yvpdr4fX58FYxc29H6A+PN3l1LlHUQ6NA+x3AvXVSQi854HLcDCDndhX0aP5PkL7A33tzyqj+Pis2EK7EFgrh23kEkZh5Syg2hdF9IYUmxbV/aDOAWaaB6vQFDaLQx7QTsPIgGK0FENiykmfuise7foo+aGs3P/yQa3Mm5NUd5hbm4exhaY7v/12V27ZFdhKUA9YjhIGMo9Uey5fZtMgkGRRto6Q4G/NzPPvSZKSFrzbuyNGOcDloKrbl3KfdhQ0/lUjnr2N+IDXMNyfrqE7zaX94/1lJ66MLmSGf+Sjmy4w9gwbgwbbzmzcSMmA8Ry9nhZI/PIb42DhDHRfrvcjL0Dc6reU4fxV8j4kJEc5IJA4b0zQ93w8xPcJitpLntYo5pF6MBQ0pZTnO/p4uNRD0mDz0hvsvrnlvFM7SnfGQDCK8Iq8N0DpoRXQJPqJSVU/1igXRIj10APT9uBfITj5TxurY4Fjovdnnh/Xzi5qvJNg4j33rIfcFCCl8ACBd0Igy8JCOnfik/fTbsnfFlCaZqk3uxRNFZmM0mstbS7hYjZf0hvdzCpHZZcUMG2PoDwdebsvNsoOWwbjgjSd+DW51rpiiwZJ2z/CpFkUvBP1AP1lHs1A/Eqc1vPZyCK8r2xolOam2Rn9Gw4GTs2thWsvsNAK83VFCKaG6VnB7HEYg4QFiko7A1OUN42JRXb77QJ43W3nh0z//kBrFNfMT6UT0z1TmGMtP7DY1ChtwtHQKBvaWVFK4IMCy4mznwFBodBVz2IJ/7p3aOM0j7i3oyzMYlYdMxBA1tA4OzVQJ3vcfjN1tE9tIzAUN3+0aG4IWEda4/0js6PXSA1ZXc8arevILOjtQBYxfOU3Cr9woYcTfa/RWZJnxZRZisR/KTm8fIfYFflNWVYM8Zy4Gurefwj6sEGXG4SfAqm83/fmGKYnZSrgFDdx0bHPym4waVMxVmj5eCOLzfaqlGO9kSAQzCmGhriUi3O1A6VBC1f+YD8owBhFydAMznt47JP/5kQHDqPP/eW7n4uEcWRKudJKd6kTACGSKR5f7bimFDeBXhyQbm+CX+NmNREE/1PO5aYOS7pZuGjAdY59D/MB41X8ZugD1lHdk0jjynGxaLAJ5mqsMkOBRF6RVWAanmBGGRAwEGnBFnwO9AgUAL1IVzJD701yKsXYApoLhc1EcMuHvTj/FDf+iVF+veK8xIkyo55cVRbLyoSkgknxkI0d7lOqphJDcw3VAtZUD6DlF21Cbb8tZBxWxSlgwwvjrpN1YQP2cgAIM5Qllr3zEErCB3h9GxAbwXOnIZObqev7bKZwzUQxCocTApRJ0+U+au141DeNQDwymCK/16O8iywvUMumIm1Ev+pUypxwUwbnWiKkkYQaXDhyTIx/QPsDFLzkhMrQoOrcqkZ2RrppBrhgYyNGIgtgzlpHqpIwmW0OFq4iFDeGkmwkgg0oCFpE/a8bpXoTSXnGUvL3vVD897CX7LKHeLVUEiTZDelY18fmwxBoGsxAurJNpQ7YOcsBQ3nRxiuaDTvuVkBtFFg8fhouGzW7OXQI/vsQA48RPY2kbqg0FDePhXcwkDpTYSChP25BMq4hmoji3NvlgzssanjEc6LCeXHUC7jwXHI3EqQYVrHmt2iFXpfQrnECfVh9/nHOqUPlbjJnKi6k/4nW65SePLvSU8oc4SBWAM1/o7SVcN0/peQFKBQ3o3mxHvPT8D4aEVvzaOohLllSvntjMO2bRGbufP9UrlDc5q25s3LgaT8H9tOYtoZpCcnZjC7CPe6AJZHfZq/3n+fYub4sIB0e6NkfuIkmLdldIVkOm/AUMwcXWpXB8qtR7DNKLAdnKJHOS4TlrHDpRxxk4VXxgcTIyA4Gi1xsV+VDlRgkmTnkb8iTs/lYUdYdkiZ5AJupYOnrJ/q1aIgUAM5gAA4oYWdASulQHNNXqM8g6zgTcqfTaVIBd4LVqVav+2i8yx7jTq+5u6gUMHPFOZz/mUN1tb14ysCskit3zrY6UJWlFOn9aN//Itk4iACQRM2Wi1DnRogKV40odjJbS8h+8PQmm4TFOCKaSPdkEjlDXKdm9636mBPZ2dTAAAAdwEAAAAAAKV+hj4DAAAAT59ErRlhZFFeZWBMTVphWltTUGZaWE5WZl9TXFpYUN4LbIwLzo7iDfFJqSDd458KRVzPmSCIbF2BHrZm1J3B5YcJjFUM9jaS86gnZKnBdx/i8tZ5Kc1DWxlrQKStPqSm1rnlYC/ji9WnFpjl8KjKzJIauA3S9FSmznoGmqz17FDdt1RJg7G80CmMQbddVLATFRKZGwoMuG32XRWJ1/06q5tcZxHhnMDPkSUKapnRS9OihZUwOq4Q2E7wXzOZ0RBTpsQ/unsagtdgMR7h7nADuyL/32cNg5bI1nGrYiOVo1wIxXhQ3h8c1Glz5ZRIKedHmDPSZoV0PxFzyPsnKPALjOncI1jv4w8B/PhgMQ1jQbdjA5yUuHjpHO+US+HPjR9R+rZnLTSDrFYwghAVzGIgLCVk29pQ3N8HkKym6EgJldV/tof/YTPHlztTJE62DLqjaE0NM8lEvf3Xvhb9J/3OoCG4pdeeOKMizpyqKRDTfOjgSLb0C2VbaNNxPoiL4cU/D5r6UjeOZp8p1rMXRqt49s6AUN1CSrMEWzF9FVDTWj9bEbUyu8L3QNS4MEWw/s8fDuE8cpzJTXLrVRTG+h3F5mTKvFEYGHx/W2g+YHHlWC+eLPHxb5NQBrilh8RrJhTqFyghEmgxlPtd49aOhP8KLCKn0gMQfKBQ3SmABu6rSEnKsey+vewZm4Lnrs1B0OvN0uBy4Rl0xpc2Br4bcex8un3TITQTWArxHndRLAT40ZjQbM5F7TpBqMB8TeDhY6tXzgcbb5hooEpPm0n4wJY9l9yMQqnTBolQglLQ4sEdZ4SpfuHOdrQmhPqZ7mpOTyANQSOSVWJMaaoyoWUpLfl5P6JZKnuCKDcH35s7SjoB7IIZvdWxC1KodiipB5AGkqaI/G4wUMFN50ibt+kKe5+X+S08KC/zKJwMglA7lRk/lR1FYAA0Iv1jYG/vt/anZEmHy9+orrTSI2IMB3NDL14xf1QK5M/CExBbGaI0VRo7i4BQwt1JogA67/g7TN2ZpCTuXke6FUQATqF7YKO6UG19gsf2EhstMKmijiCGIQvuG3LCwwZ7AHQqfrog0RKE17jw3v9tc6E9MqvNDpsBQYdYl8QSj84L2/H8HxhQy+ZUxC7CB8U0e9w+Dq6VAsSXZ8A66zxIgIpfxfNZ1idGDuj0Vg5wCrEmOAs+VsXB6rjWeqA2GnlU9J2BUosF07wMQC8ccklUTvVbrNUAh48JtkeHEZuirYNG+NkIceJAUMvFJYBu2tCMwpIj9sYN6G6uLOxnE1h9kpSWhnZgHiE89X3oEDbbfj+TNnR3aYfWnM17Yrup9reU70B2QXPpyRNnNKMmT1DYkNs1lZ53SM8VOprNi8RnzfuAUMqXO8a/LEpWqoHEf0H0JdakcltRDA1IQ9N1rK7p3q3ey7JMZWzXr7oSdBmYZ737xVIuqfrVvQsdCoATR3+++h0VbXEwXMuz+JuoKPh8By2MUgZPlJerLSwHgFDI8/ODhvISM6Kgt0SVJfKH9HSQ6cnTdDkuvgcS2h/1JnxBETwRiexnJKYxe/vptp7lklGqR99rmdfSOg3TZleziDMYk5LTi2rv2dX7YJOVxDiAUMeXHCE6tOo245SKvqTQPOLvkSKUl0d4lp92t/xI8gmgl6M69skN3ViLbDdKNMnSd2JYjDK9035G1X768uXiG+kBTmrOHMz+0MiwLNb7gRhQx29RUkvrojnkQEgsgHJmOouI2NEekKO7A1biPhDj1c+ongWdQrtxQFV9veFy0M4HNLckdx+LfhumDCL5hwE2EA1nPjCkjVuIktEfoZVOh+QZjuTHEapBZiIiORXIhRuvPo3QMqhQy5J8nRNYLiPhq+i1g0DFsNrvQ+3qCP3GOI9pO2GFUNZUYh8VxJ6l5T3NkiZKHNMsiNB0qq2JFnHig9P4yuejcQz7c+0kpPD5v/GYU2nWc/RFwie46kvoZRBQy9R+rPomBRVTvOv8bvcC7OLuZP+j0LKHa/qo4Uc1r9cx3xiz6aDbG9tqsQVzaLaogMcjz3YdjegBOMB+GPzkXh18rd1M0eiWHU/yK3dM6vhpXZ0TjUzAUN5emUb+fnz0UnxXo2DkTNMOf+bKgVMDYsw+Khj1vy59lTUzrOER+Tl1In6dSCVjHc5RUcodrWOOLZDUGM23aGS6bkBktXmc4Yt/nlNQUN4SYjHlCJ73kJ+d3M3FQyFLclPSxtnp8Nc+g9DssEXqcVZtcbh9joDkq+OzepB7aoyzHu1pYLI0yxw7WNJdIUlTbjZuOQIDHH3y+XCDlS25SsZqT2BQ3ZJ3AO2wWmcEDnZ67ftHRVQsEUnQBVusAZ2cKU4DYOXCjJl6+S70Bjpq5F05bUPvNiPkQlp364f02E0F/UG9RcIbLFWGFubbxXtlSxcwr2KEenSoWhOuf0dWv65b7Qt5LlO1QHhQ3hFWgIvxHp/q67v4uowvKvJKRbOcjV8lg3sPGqVUGMUqJrqH9gJ+SUShCI4f7LbXegV6TB4vEFg1sVO0wKCoiObz7sXk91bxBnasMwQPSMTWyJdhRUP6QJeL+RjbxlDeEVbPNtfZ5iOE4fXWh6JzDrU1FYCJynSbC50UEmABKo+KrEp1YEYdoQlCIqcn+xemfxzc2rR5jtK1BZd/5tEjYIOFujiJF/h5TVcyz8MN6R5wUN38IFG1qgHFMZFaaOpm6/JZGG/FTL/ZwpGD988ULLuypWbBl9vjiv9F0fCXb+vbRDr8Tu9PDwM5GjOyG/rK8leaXe8J5rKKUW3+jfXcFUpxBaDc8Za5aemP6ExQwpV1bt8zPj51ZXO2SC+EKxkf8zr+qGDKeiGse4Lum4na5+51NREyEyoNAjdEP2bL9CaAilcDdjllM0m1LsKcV/A5DnwMxNlFBkG+dxLdudkzeLjsERyrI2BQ3hOi9hpn9d7xZm4mXUAskBpp4whDYQKPMDuU7Ludn4ogIsOt2NIx/kFnV3LyEChRIsf3/Spc8TFS8DIKa4DcchA4WKM/VCGt2orzbIMWBJGIDm9OOt7AT2dnUwAAgDICAAAAAAClfoY+BAAAAI6C644Za1tUSVNXW1dZWG5PY2RdW1ZWW09EWFxaXFDdx0cPR9ogMp2KiwQgdDjWpC0j3RWtcC8KbjHcLZmqT/r/g5kMt17Gb/CpHODAlUuDL+0pTviCjS8jU4WlghkV2Wz76YXgOaPeSSOFE4fP2eiY91/mwODeFQN80K83hFDMrjLWhgaqnuRAUN3ksSJ7dc6iuy+eXfGbPf6nCvUlOh0oF7dJVMoAAhBf6fM5BNVxeNn2G1+vI75weRi7K734x6Qkc9Tt8y1dzGz1y7sFKpdYguP4iPLZY8xMDb4z2NYAXYbOoFDd92Vhf/z8zvTPGgUyfpFdolcc0hbAQoFQBCvXtJollyba0fe4EWOMW0IaXM6IINfks8c2NJ3A9SPf/GZifrDf7Yyd9FXFSZ0TZKpgyLUC2wVqwFDdG9J0KmoFe6wbtWv3lK0xfLPwXkZbJFzLip7+fXVnTgxUv8GTU5JlbqEFLynKlE7VnT043v6vSQK65sl4Vth1nZD9cOiroYBQ3DTq1vNCzsAur2DygkMO+r7xJoC69bHU7GWTJD8d0S7AyGSwKqrvAsJaxDa7K50sP7kQ8Gd7J6Rcha4Nodlv6DoKQojJEH2quKzf8pokBxnpoFDb7T0AHoJnYN8TzY/r1I69XSkvxVSM4AelvBVnEEYwZvmCGy0TkVAL6+q863t1Hsb/0VxAVTo+sJM9/wXdw+paeAaRlrawPUFtrhq/iSgSv1mUcqBugVDc1HzdgAYvvNj4MRi8jlxic+4JEH1LEbAUkmR7gCOy/URUm0ztHtOPsvqpx9t8u2avDT5vF46HboU4IxZuT7ZywqUZ3ywYUfHm+3aSp1cJlADIqpIDsaDLsUBQ3TMCmOMdkzTgLcaEuoCX/CuUgGhEDYfY0odcEJV/PdaSs4hgYkT6aENLP6n0rouIH3SYTuMSI6o4xIpdavrfxdguMO8WbjXkx/vtfT+12wHiJlfuWDJQ2+fzYyHGw3tvIFf6wDfg2lP1izV6Yuu61yKxiYSBoA8+Ug0b283KWTgyQvfRawDbetzgWIbAuCBJX8we/ko77vXSvYCb19QT3ZnOC3YA3juhw8+BhgDaSFDdZdRonZT9SvgF/0ChYkQv/DCq79EbTFtyV3fMPYOsB/KVV8vnD+XO/M4WrKTBq419Nbe6KUrw+xHqfcL8lQcokni/ZdbyRMwLHzHGX56LWiGdOhy/neBQ3VPvUF707jj8k0Q3IMq7VQp6fpbronBiPTQpmHc4+X8oJYKIPJWkOJ79oSKOPKvtlkSQbZq944Oq4hw7YikM055rAuQ2N934u4h6Wv4lvUocJqn4o806jXiiogJfIKgDPpCDoqch5D+6bBAUCFDdt1ta1eLcXOOxjre230qXF+wEZvVWkOg19+3T8ybex1MEJMcU+pb5aG4m0KtGdPNXJDorPuqoW9IbcVlm4vgtHwYpIu7wTmL1TfHu/ipQ3PNOAjS5b/EgIUOqjkW/CPwIVdk4PDASwPIPopw6MJWlZUykrUPaxSiRx1FzJDV1RimWZTI/lC0sR5wYK/Bf1zsktSC3HXRZKXGn4I0dSrFzh1SBNp94VmDLrpaNNnDwn0BQ3gtZH37fs0fyd8E1UI3DlOO44O51pVpkk3FJHXBzjM8J3eb2IhLvJCq4RdCwcR1mcVUitbjhuRv+iX+SuC9QWPe8xYoo0iasUJxlkhDbDVACpR7R3z94oki0tCrbN2oXPgxwUNpk/Krm8EvL7iRrVoz6cIBKirypLogrSZBkCqiSyWQI/MVj+5V71ub9N2QnSKxUeUJxiqten63SK6JuROUmq3bf8JpXs4ogR52U3XhkpE4KOGqAD3Jw7RVX4ZiAUNqyhCridotwWEEHLzUc26qD/AZs/1iflG8JHkU/wPPMBcM1SH1l7BysjmxPiZWe73WeLtvN9MHYqHFMatJY9MzFY51QEoY6UiDRaHEosjtGkJUPd8HO3t5A2FDcyVADYabQUdbQqUQy8mCJxngbCIxV83sOpFL/Gj863LSQTcjTvluRB301FTRT68+TgvLh0JpSaO7Fyt3ZYDhUVcPQxwy7VvRZcYwxQrfjn/1q2cvQUN2zRL0+Qzgcm+I6rI+WG3jEXJz0i5yiNG3y6etEa8qI88MTlulc46Jgml9NUDgwfCO5BXYIf4f00ZveiirXb5wlmgMhmAUUk4+N1y5LCEqqP7KA1LBQ3f0j8F/eJkPcD2JVhmYpb9YFa0dfD1meGl8II7LhJWF60nPO9sUdeRxlY4X8Kj/2wDqiwbzgNWA6P3/COKePJ91j3EHWGPldnNHqQPY2PFbSNDDefMpkWZggUIonQ6jNzZuEXTMB40KcBGFS0lUYkaz8CEAvEU7pcI1gBF0O44iXAZCflmUrlC/fjeL1GCCDPX/5beVtUyzKawbHAWfCEkEGM8VTichzoFAeqw92x0oTZLtKMeDfU8Th168gYLYD2qwi0NTW6yZvgmQ6A38Vi1dZVD/f0ku9IYtTMoKQ4tavWtCMqr1FX7W4gFuAUMFY9dhC6c6OCMnslJq4IISKxbN311ZrlcNvZzzH3nrmnCMiPpaMt7cWZzd7jL92m9rgATQxbB9FGPnoxceW9lyZaYrNq0tXEkDf0bsp2/I3bIvJT06xE1DMDRrR7UdZ9MJGFigo30S8QigCMQkSnFs/7yBBg9uuGjeIS88ikeLrvwdS3H0Iwi/ZOuXBNRKm8wR7KZlvGr9+fDgjNYwYPq7Okzalt1hZh1ZVuCz7iwEduxzAUMwPeuSBDhtN1ijPKxSfoI1/wb7EatAUhgq0LR6XrseISHV9ubsJmimqJVCNshUcyaU+YRGnFYtLJmx4Zvi/Seau/H9wsxYgh314A0a/OtGwgy8felcICLVoUMvT7LYeLcm4O8nntLy1vbiwOJySRpS2B8kv+bqwwKQ/l2HYG3jbI0BBdyiTsuDxt8JXDSRe/vcsGtUILDx3XtE8A3hcYL8qGBe+LtqrO7xIsivNRjf16M3e1OBPZ2dTAASAPgIAAAAAAKV+hj4FAAAAciu2wwJQLlCCu5zj3ZZaMIGtzA8Z9Ycx+TLO86Ksov4Z1VPfoKsMqTD4XIVanE0ud8AXxJQ7jRVN3x6qUsb9EJ5VNDuE0MkA4of3g2nk4ofFOjmEAciAUALhRV0K8H5+IKXhsLXxByzJKn2pT3vV3ntT7ceK471RxDCAu6CVuDt6TCAw2A=="},"resources-voice/audio/onward.ogg":{b:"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"},"resources-voice/audio/pass.ogg":{b:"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"},"resources-voice/audio/same.ogg":{b:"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"},"resources-voice/audio/sharp_l.ogg":{b:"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"},"resources-voice/audio/sharp_l_l.ogg":{b:"T2dnUwACAAAAAAAAAABaLEfYAAAAAFMGJ7IBE09wdXNIZWFkAQE4AYA+AAAAAABPZ2dTAAAAAAAAAAAAAFosR9gBAAAAIqHJfwE+T3B1c1RhZ3MNAAAATGF2ZjYwLjE2LjEwMAEAAAAdAAAAZW5jb2Rlcj1MYXZjNjAuMzEuMTAyIGxpYm9wdXNPZ2dTAACAuwAAAAAAAFosR9gCAAAATr7EiRlpYFl7VGJhUU5ia11bVWpBUFtkWl9iX1BaUMAFM+uadRuhsyII78T+bGD3AnVoIL9DAYvV666y/s3omvWAq+2vW3C9jUi7fCftAm0oQPO3Morane8NLduR9gT2ZHUAPHsxcs5r0IvsQ25rV00BEXgSO1GiiBD21mpzQRx21loauQfAUNPzg95k6XXJQA741AL9GQxX9FE0o5zj4P6EmvE52xv8HnFDrbbqWIIy0n4Oh3SuPN3L+63thMHZsYdTsR+fTwnoL9Q1pvYA3R2BK44yyNKCGh8e7xLiln52nVDodPE9UNPysbtJmccFJb8Xne8fv//mWkbY9jmGw6MlZ7XgLrLXhG9OKbv9S9DRXzdX5bqCslUyDj1VewGqHqwwuxDX2WQLKOQ0PpYmAWPtmWUb/n5cb9uJlJS6OYBQ2IHb/FKM0q5ODtcrGs7gScM7RLF8YQmg9SIE7kUsPWgFZnrBCupZ5t8Py4vnByPC7cjRciDah5q1e9GyM35aDypfyF+XQiZMXFLQaN4BE4eZWIOubRRGlwPR/E7eJicfwgEjBU2r08F4CWECLATEc1xjopDG7m+0BhBQ1MQrfX8XqM/JUlJ77tTL7YksszDNulHJkzPSj4RNZh82rgyLxUioIyXvPNMng/HaX3SrNqQLNVZdavLb+7yxwjOf3wIbbv7g3NCv0T6oalOgICBQ1fpo0AGo1mlPK2faQNYcl7cD3EW2TQBpxOeTs1I9b6I/xwYqyFWFJkCtEQ812NM+LUEzhd+B7sSO1lnS34DK8g3r/JKZcIr9PoP4E/sP7BuPbjjDXxeBv/7Nd+PF4bgKUFDT2sB0/VDW6Tau/wp2U5iLZc3xUpEvo4jzlG+9SAMNjE2Tcp2f/4zsK0nuSe4qhRrCNO5gAkAxWpHzEmItW0teXR+dSpCmwNBw305X2MHuAJIr2PUH7r91+jJOUjZ/2OhQ0lygvdn3kEDJOuWFv5UNa1lg6m7dbP8cG208Ly437jJtgdnBHomaV06OXj81MP5//4KTpAtk9FKq50GsiPtHiXvUGQiSwm1Gw0VWyirV7DBQwaAJZ0LkVW2Ei2doHOfULxDU92qox6w/So7rE10gnjlisNlTQZzO7P+T5ZMKCUYSWqQrvzkl9AlTVJoMH9YACElCoSssahcjJFUcfpZQ3fwiOmOyO+vH076Jwpem4S+VTwiv1VzlRJE8+MfGJDXfJ4Pa7JHV0GHZPOKMTixXhio5ej/avQIywnkhQg8geHBlhSowwC5lvIVm+OdetCiCAVtF3KsGPtRqPelgW0+G6FDbeugE9ioUMgdeck+CjmpzgDo9w07kFUUblcbGpBkCXP2ylUSxujnFE6Rh1UwL2mepKuclB86VZNV9hINBqkn5MgsLbWhXt5qmFofwqt+XKeOvv2tF4cuqisH1rzJMJdNgvxSPMUs8LJPwUMwAChEViqfa5vPHYpIunFeSo0gfAYT2OOsSwtCTUNFaah4gw4pF3jP1x6k/nF2WB/sFCnpnAC3Y0CKMUS2SgSAAoy18OI9yl1+oQWa48MsmEo8UlA6JrZJmg42AUMwWAqJ0QcRpNLjQKly+HeNl3JdEwhuCAURv+gbYqAaWrWNbaER0pw916wgns0Sqq4yfS8/UWseIwaY8YBjTGvnblt4HIYv3jmZZoNmsXLQVVa0QRvnYJqrZMFDeXRkgglPEadi581OXLDST7Lk3uX+PjW1ZddBP/na62QMN1z94tRnz5UWJvUhrhpxViuIPPW5bWsJMr9ovqemFcMwOhtC0NRcVZaBHUrz5F6WOPs5Q3WYeXmPvqrmzUhVMnRSMeFKb+Xhk7ocy1Q3walIlYOCzDMlEUSBvfwehgt0H7+LCZ/E1ExAeOi/UKeKVJAstcq+UwM7zftnBB/v26sFyduN9f7fSZV5/S1c3OmXZsLiST1DcxD6iUSlsUIvpgaBFoyEO32qn5NBanukASsmDvhsC7eOuvTAAAHc59sseZmoD3oOkyiGxZA75/rqEEk0gXckSBSYCeW0gUExQwaNoZwt/THriBLJi7cIWm3zTHPYuyj6+4DA5CVD+ek6EaKc5oxrUMI0bIaPO53sRaOywjWpdiVQJPPnZ+j+cl+uvfPqdufnqDYdjH9L0EFDC558DwiW48Ouch1YbO3JBJxZJ6r60cX5pmouvkYvd5Y9tnSs6JINyevWHziA1EoHd1XIuH/WZ6ztg4Wv5C7kElt7OK16ZTxt0q6SA7BVCohNKlLSzgFTnV7RQ3ZGp5qJ4XaEv+LBMEPLvTqzKDGLBP8suDQqfyykbx1EeE4TMHCfXNddMHoWDiBt+YlJmSA8uCnhYQNz2MXzhRm31YG+hId27Frypdmdh8jmC/OBLfdeR9JFJoWQl3dN73lUgUNw3U5RQnstP8z6W/EfkqegNoQK7fs1HEmQFukoU56FX9qBhpOeVNsBfZHZ2VOoifd1cInIttciDGdEYZR8YpJ7w7b2KRYQx+cwUUvg/RHkfNgZpeIVLpjr5UN1ucYVkblPs3geNm3QEAITTAj7+dmjF8fsIMSjvBOrshb6rkq2OWWCrXhy0RODHZChYmIvlosxDWOVmxCWYjlr8V81nEoxnvj9n1A7HRycOoB7L1M4vULNzQNaVVEBQ3TvaSiBjwTgPWGl68VPZyqJOubTPlWZYWW4ACIoZZcMsBr0wwrIGPlBhwLkuFgvLXabCWYh8jtxIwuFN9QzWV1pD9296jRfUJdWafizgWMKAMDfvKxy883VPyPrClFmtgFDdZs57HHKlLJlZHp02FbWFcUtds+UdKwhSRIHlbG0s8ZHQtpVSBZitE9T5iB4Ug9AsAy0uWDvvSNI8yzHpSt0CKDZoV6dDUhmUJwqjcNuJAnYY0RaYvrtq+Ix49fqgUF/GlcnzSpmMswhfS+wD/JuEfC3dd9Ie3GiaOzpRweD8RcWvQw40u7bxoiFjzk2iKp6WQFYRQYki+k+bupzuGXZ2pYoXPS0up7F0MCmwHrdQzA8WrveefT1YAtQMUzEgKIl7/S9+edavbgw6Q09+j4HXQi4eA3nDnl+8FOBHOxTKhE6Llr+YBmLIzKZs7rHQ6YiCInoL7g6g+u2dUveQAcYOigeKO2iTCIBPZ2dTAAAAdwEAAAAAAFosR9gDAAAAIGHcvRldT19mVVZdR0dYZWFPUWJgZFlgWkpRXk5GUMLPASEcR/aVVmaoO39B02Dxj5kzROfGOtV07PQ4/JT7xW8OsF3HrjCT4sWK+sV3UPD+8EqhNusnREzkjNigmosUctoUBXBLTU5ozKhwrOHtjXmLHf3eWKyRYSXgUN0vTVpYxem8TEhOVJcHbjAy3FlMA3iNsXWlI9iwWS0iI9H26zrYCr1c3VXJ0uG7LULPtCM5zXuMnHfdOMdMkOdmpW9BIYogMmax9IjCgFDc0ygNoeZSjHXsWzmJV5ItxQ0syYnLKBreMIOnYP26jFxu48EPkPg8NSaFsA9mxAjt/a10x/P0wYSE9ebed8MiUcuwdUKgCeejeErbiG0pKDrfn5vdQ+SP3d1936SgUNzXiqBYipWI0HiVdcrGwrlAmAP4+SLAxi0vQxhHq1qzogiQXWEGSpVOjeYpu5jt1kmbSUtQw3ZTf6bF5eBustLehtmxEi0/IiSF4TdDCXmvYImqrwMnXyoeGtXd0Rjl+1q3NLQQUMvhH4evGNpixlN4CUCvzirhp4/50Ddk508bJb8pDh45Nok9exJjxC2APzVSkd4Xb56n0p/ZCmAvTWkTOdx8ymJMwLu7OtB+hL5ViRPn8rdEi8dTQFDLjB10ITCxNoxKqEoBP4OA+aqF7FJqsJ42uKgbgTjly4wZl7etXzmmUdJ0Lx4GpaiOeLDc3Jt5Yq8F0ECcUIzlzyHgo6DFJCDo9ZUdY6+ajseUcjsLUMuoLa94enxntHWj/cyqZeaUkcAuveRBRIc2jQld6lDqu7DTSO3VRv9go04pydxqvGdHXpbrEDbsdBV9FELqxxZc+Cl7wDCo8lNtORj5WhaDZP+oA1ZBlVcqDU5wUIvbC8I7wxlo+HcBDzeGzXHNCDsmjD73DNI8Vr0O0k6+2nSagSd++T2tNpQRLFM5uiMwmFPTv41gzA98y7bfhfQjQRGaOitQAvf+3z0o4S6uzz9ADAhD9o4A6HMusoPa+sh1HermhXi5pTPaunFIrZ3BClDnv4tP61Ry+sZmIZY991oCA8GhWQOkwFlVIFDBFjeuV11cWUMpPSsITW6nyrFQJY+2SLBGqZ784O6jdRuh9stvKwn2murNos6RckdRfxwWpahtORr7yCn+mnV5b0N+AYREGtvjAh4c3YbsnvuyUB39DqNQwu351CPbCTU0cHrV49KVtfhmDRzqP6mszoVoJ2ub+cF7rWa3lpEg68Q+OlpZkCLNvSVkme11/zHJrn2je+nuI34mXN2QVoJJoPQELKpKI/l6mm2eIfoU59Tn3+Itdw+tg1AlgFDeiBgdl2xMZj8c5byNirMAKEETrvX/GZZaZcnGT/enmCT4kF7xhng8cneWzSlEIRNG+4lIndj/cIb6eFqGjouwrvAkcdVRtM7OVRRJ+hy9yXvyUBehUofUTnBAVqOZ6jRQ3a3Ss/jgLS4m1hZ2gZt3ro6lVVhtBFmgj4lKmu1t1hSwjstbiPfRe3HJnQc2qcd5mz+MZuHw/nzDfHXWG5Zo+F3LnFdie1ATrt/NQZbAUN2t09UgWHpjqQC2DcgOmq2Cs5i5dVZ2VqRIWBh/vQdEDypXnfQtkQg+rzvon6aMFlGrQRtP1Xzqs+mIN8iSufS9LoK3ap6KH1ylv5klAELDUN36LGE+CtssYZYvRRJiHg2qEzjE8ylZRdWRqnAxMFnlsptmCF4v/18UCpR+LWWyn9k3LQybAu3jwklpUeyQJalLgzeBMbJqodiJUuFTsISreq/UUzpw1DDLMLLq6/IUbYBQ3S5EG+M32KCaFZqJ+mYprxQCM0VEmL5U3j9TfQ0e8Odsg+9AbTb//OhDKTISe/Fhq3LOI2OiDzCBGPZPp7uAr9m0iH74fR8C+/PZ/gjtEQ9Dkinw/dGKlN4/0Uf/CUlQ3oKhdXn8th7Obe+gSz8pWSOX0EbJRukf4eECa8qzRES1LObGZOPhINqKz8teaOFnwCj00+uIaQTZJtKcAfUjcWXcFGULME2dgkbsWRDSqMmDgsxfoBlgPJ+azkx3O0FeDYY0UMwbTV/JU7+FlN2lhVZ2xs60Mumz8eWbWNARMbPk12S6hU18LJ9wWLJlRT8vQDR8L7BkhGxgFwDo659fYApLiEd1HNMonEeVYWdKEELPiF79uw0v+IO2IlBQzA9jY7yZYwqVHeLC6yZr5QqtnRRa/JJ5PDBo26/1LL12ObvLzJsSb7fmTjzthgZHyqJWSJjYG90pazxazKkqpbMhcaLGy9yQEkpo49WpF2W+uA7FyO3FkJP0HAUumUBQ3jUDHfIj6m8/NzlB7YWdwEqR5lIBpoVximvJ08X+g5RLA46AjydmxvpGKHfD9ZyrjiDNL2DGAf7oaqPH/L0aMRY6uk1HUwyiPP8KUo/4OQ0PL3hamYJ/PkBQ3bDiHXJrCkT/iwozs3QtJ4wPg4BmLCYQAPI0TikTUzTQ/g9+VfgcYklsFCrBphtpC4/eBmt5ijgdJ+NOUSlz3OdBEzEsJcN6olDdHW96BnD5JT3VpUhnsxDdoS6YaM9R80G0+jMinuabEtPEdpwCIaW2/NiJuVxoHiGQ+5m5P1jStbHrVVvCUSvn1rOk2Tpn6pvyb5U+UzRe2FDdH8omzMfPazC1ORtewIKHZ2L4Oj19sXEaExFWFc924SoWBk8KNgH+wZ/d1NxUP/H52CXYD6QJVXXBqnvgVttGeTBLbdQpEeenTJGz61IrT9RWFbA76t8Aw3tXh9xQiA2oCFXGfmOWbmqgVyNIKKdDo99iyROcI6El41QEEboLKIOdBB4Q9yePQWXHGlclqGezdtSNgVSKl1EDtfs8mLs0rTekjHU553pwCKBQQv4CJTMGrYlw983//aQYL/P/ScdrS5X13qtr6+f6c6C2gJ65IGW8wUGIppDQQIV2Kgd5ilgEN+IoAfZESWD031h1EQJaT2dnUwAAgDICAAAAAABaLEfYBAAAALvuyZYZaG5LWW9jXExPS1tYYFthYmpfQFxcWl9YUlDCpOAomve/Ol2bmaDH6q3Py1X1AGGP26wTqatU4LNRdsh5/l0QSr0J0NV7NPh2dyFJtekSLYP+40iFUhgd7qa748Kdo4wauP8MkjTWdu/8G6wAP/Crgy/YFDHi2yHiLMQ5FyJa8RjmUNzXi2r/miNUMjrbO7kKaRcVrg/F7pbWgSThtgejNNnvSqmI+5D9/gzBdElIW35A2gHneidsm3y5YtVx8UDGhy0koJ6mdniMijlu9vi62iehAHAZNyyGNeZDKAORrdDstkUSnV3U31IjXf7ZfqBQ3fymZkiA+JrSxCeZVPGRdIWPIMLj1dgORmQL3qYaxRZCisVbmcMgNwU0/jAWxl5FMlqmVpEmBDWC38RpWxMVIvBlfpxUpJuvZ0BQ3ayNU6MTD5VEtwzsnjDgfrycoDt3Kdu09rTyImCzeJ1rk7PAvFdQhrUZJDKtXHZXkzytJZnhgEbCW2IC3UbLOp928G2WdMzqFTfZPAbnsQpThCjgPUwcoFDeGaaI+s9Aw2SLfaCy4U34Er83PB0SaRUHUMZOVCRrkkLQNfxV733eWMJynvKI5Gj3xJslBE9K666U6aWPHyDhKmBJr+umWmMV0FpJxU5gz/b53D8Xvt1hmqzMxa9ns+kYUGT3Kb8gYNurVxuTgFDeSdf4baxfkfm7JL+2zXdWdKFJLx5eS8MFUsXTVXbFnuU0b624o27gm7cbmNTjKxfxI/jN7+/8vGHRnU6xTt5KQacEeryaHkhC0UQY4dpSsiZoVXh657AhLB9dCkvZSEYIFFDL3F3SZZHtQTnpONrVdwvRoCRl3N5EJsMJ03C1IA/R2SJsRXRPqXlsYaiE/TD9wVNo1Uslmdwnk6ZHRmZd2q1zl6w9d+oDbxVfmP83lbxJyp9tk+II6BFdCTmFUMLuWbNvMVIrqaGVFv4qvN8b7xRJWoKsxE7kMt5w+Fk9lD/IAt7ws+vqZ+em8AxwxQaXBuz1iT27/dJjWpP5cqSs/MChieR5mSFpsFDBiVULKvNxaCnY15ZzsEdmyRzn+zA+45Un3N3CCnsVA1VBVVe+4/2hBNfrviOAKtAPUylUOh1fpXk/uaebTUMCAUDTF9+QSMZxHCDXUdBQyluP6GFJ8HZPk9R5Axozno7Xl4m+TfEzKLy92C1OmXW5n67MCrDZ3tnGmdkznX5/waPdMxBg4Sk0T/I9/QFxd71VR0TmK18+zWVQwte/00O4KFBGMq5FdPOdq6hWBJ8fIWAa5P7BhRq2bbDZBKwmSYGDLrQyyXNlVorM++EVViooBdJImzwMqJ88aG8pA6BQ0H+PweJDlvBOfNEWTmpRCPjcD/egUN2fomT0NxpusYPLS/OIHbl1baroMNVXH080VICICWZRtL3z0dfK/fMqflBGoz4etei2TQbYMQOyX5fIRKshjjkxrQCMu905qIoGGrP/NMunsJXRblxBDVDcww+/BQacolE7j7tg7fccf89RItEtdwgIc0H1d+sIF/jLKtgiIjH7+Heiixi7S9/XlYcSi7rxH756Lc8psMmUHfmaaWvFFEl4mWPqaoCk9klyLV7ssu1nvOM6YIDpQFDc8KjRNZSYXctGm7YmfuHQLCbgvWIqErW3fVDddru+F1GMCAGvllslvSvT/4qHPpT9mRP/syYKKZtiFy5556KxSYK9r1a0QPL4rMzbktCaaKoWInqxxeSUkvBQ3NRtVBfiNF8VaXEeATT1gXREmo+Tf0GPUNeojkQC6IeoDOfpcVukJL95WZLQcIJfM+GmZC8LeAC3QQSsA1LBI39Iog5J+sz4IVgtyvC+mRbzstWbTRLzMY5rpQbRMAevUN27kEDLdJrf0XLvc9+1wCNojCgOFGRZ6DfA7d4UOPvH2KTHbPkVZY7dc95ZeVjorRq5lMHoU6v9g7WrkpZeGSXuJyvjCpC6acFKDRqmsAu9QftH5u4Qh8iuQlmf31Lr12BQ3kK6He0riAp07lIea3Ip3wNXJ0sPp0T2A8gTQYRUwGA6ufhedkhHFeS61ZxmHgBzIrvuqZOC0/p0xaglxRR6k0K9a3KxCPTVnUubr4Ly2f12I3u18kA38RlrTByvwTUZVY2wtf9QnqlzUMvNkd/KRFX5qRJ+Y6k1ZtGzJzJDRGgbFHOqRpyDoCK6/kIJ3kV5hM8gPQ8MUwOE9FjYEr0JrjYi7p2grhSSQ1ROqlQMMVU7fy+UPXtEVu2ieNsI57LOAAIGN9yog1hQwt6gBIUDEzKUOAh04yoHPsEZWfXhtE4A8+GmAzv6PGqNsvMtpzFQr1vc2neGFd65PHlZnOsA8cSgkDlcO89cUML0YlnPtp1LBHY2hoo7k3SN1hECCQQOrQfHsypgW3z+TxhK54fwQJ18A/cPXGvvAOpRL208jSX+U95fVr3BhY1/RtPdgkx+GLIbiPb95ARdL9nsGUWqLnqLP0xQ3YtwKBMwTQvlJCg7d8lHCwS2pOmkAzxrDJJlGa1srraDUUPxVyvFJJXyh3UyCaIkSAK59MABwjeeUZxtBT5pmdq65YVtgPy8Y0GF85FszPlDZBvVX0M0BhvTIFDBzqC88Q5vjKpUalw/9X2C+u+QGGYpJlsi5geZPznrUkXzuFMAJ7YzVN0jypV/k6IMyuA+T+lv4cofCzM/8F5zhFVdQtf1AfQDVUwRkdIUACPoypXocNYaYFDdogHittlvWd6B7RMWISLY/3MC+QYvDCriR7iSm+O9LZ7NUG3+C0F+tHJrsVrOJmMG0CakaaRGXp3DQV3pRQynBgKFwj/HGpNNKHqT14/n39noDj3GwPhYnLefFU6QUN29xqd/chujFftDr894ggKxhPQ+VUxOXiNjQhvdEz8MG1VphL+p9A1R9uAZI5KqV0isVDXtv7grk30zWRlVFrehyKkuQndRqxGTqtvHhO1znjGziP8CgFDdj3K0zXc9jpsqQUUEJd6OSbe5NsJtnVKZM4ww0/xKYtLe+7AC5W5i7UWvUmKzBjyROnKgOfB1P9ZpPB6Ab1p44ooegnZC71sUlYql1+zYkOdPZ2dTAARgVQIAAAAAAFosR9gFAAAATYg7hQVlX2lOL1DcOCqK2EoiyqssxniwDr3+PpBHhzgAe4ZYbfxnawmOzCpbHfwT07zLjI+7fIpWjZrTywRkd0uVSp8X906eSvHuLV8iT+G3192Pb/TDKx4QomyFZ+qHbDFHZRLCv+5+Ujap6NngUNvdJqpNsj1P4QHutE4A1gSL/l7dgnURFd3hAhRX2mUPWZaTYPx3KEoL956dpAK6VqkntT9cGrBYjNb4h/oxowd5/isTT+oCvOMdjxicA+oIt+BELdI649lHzYgDgYBQ2tcROymaVujgzLK700TcU1AXyZ4NG2KolxxKE7QC+BzEk4H3l2bv9VGnELQRqQgSkwSLpcSFT4GIY2jHjzBzb0G1jzBaJxjfN+wcODmx/6JSxAOi70ro9EHrhSaj2x9+jx6CkAmLeeBQAygZQ9zPfeKkCwOeeCuXbYtudN4T/NCxvjyF4ptoIX+WU5SZAvHUU5K6OBCcIqwQ066uyRUNeeokVxWEMG++5V3m5BfjZsbCE4mKP/dQArI2SEgzf4RDibMPCSppt1CIVHUG50PBJD8eHvuRbitEKUHSWZTwsIlNKKhP4A=="},"resources-voice/audio/sharp_l_r.ogg":{b:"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"},"resources-voice/audio/sharp_r.ogg":{b:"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"},"resources-voice/audio/sharp_r_l.ogg":{b:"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"},"resources-voice/audio/sharp_r_r.ogg":{b:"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"},"resources-voice/audio/silent.ogg":{b:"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"},"resources-voice/audio/start.ogg":{b:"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"},"resources-voice/audio/still.ogg":{b:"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"},"resources-voice/audio/summit.ogg":{b:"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"},"resources-voice/audio/there.ogg":{b:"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"},"resources-voice/audio/turn_l.ogg":{b:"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"},"resources-voice/audio/turn_l_l.ogg":{b:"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"},"resources-voice/audio/turn_l_r.ogg":{b:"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"},"resources-voice/audio/turn_r.ogg":{b:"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"},"resources-voice/audio/turn_r_l.ogg":{b:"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"},"resources-voice/audio/turn_r_r.ogg":{b:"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"},"resources-voice/audio/turnback.ogg":{b:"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"},"resources-voice/audio/water.ogg":{b:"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"},"source/Chart.mc":{t:`// Headland's own map: water, contour lines and paths around the day, drawn line by line. It is part of the app, so it needs neither
// a map on the watch nor a signal, and it turns with us. Garmin's own map view stayed black on a real watch. Made by tools/charts.py.
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.Timer;
import Toybox.WatchUi;

const LAKE = 7;
// contour line, every fifth one, stream, river, path, track, road, lake
const INK = [0x66604A, 0x998C66, 0x3377AA, 0x3388CC, 0xBBAA88, 0xBBAA88, 0xCCCCCC, 0x11406A];
const PEN = [1, 2, 2, 3, 2, 3, 4, 1];

var gChart = null;      // the map of the chosen day, null where there is none
var gSpan = 400.0;      // metres from the middle of the screen to its side on the walk
var gNorth = false;     // north stays up, for those who prefer it

// one way to look at the land: which place is where on the screen, how large and how turned
class Eye {
    var cx;             // this place, in metres as in Line,
    var cy;
    var ox;             // is at this pixel
    var oy;
    var k;              // pixels a metre
    var s;              // sine and cosine of the direction that is up, times k
    var c;
    var top;            // the rows of the screen that belong to the map
    var low;
    var reach;          // metres to the farthest corner

    function initialize(x, y, px, py, scale, up, t, b, w) {
        cx = x;
        cy = y;
        ox = px;
        oy = py;
        k = scale;
        s = Math.sin(up) * k;
        c = Math.cos(up) * k;
        top = t;
        low = b;
        var a = w - ox > ox ? w - ox : ox;
        var d = oy - t > b - oy ? oy - t : b - oy;
        reach = Math.sqrt(a * a + d * d) / k;
    }
    function px(x, y) { return ox + (x - cx) * c - (y - cy) * s; }
    function py(x, y) { return oy - (x - cx) * s - (y - cy) * c; }
    // is this place on the map, or only just beside it?
    function sees(x, y) {
        var a = px(x, y);
        var b = py(x, y);
        return a > -15 && a < 2 * ox + 15 && b > top - 15 && b < low + 15;
    }
}

// the whole day, north up, as large as fits between two rows
function wholeDay(w, h, top, low) {
    var b = gLine.box();
    var kx = w * 0.78 / (b[2] - b[0] > 60 ? b[2] - b[0] : 60.0);
    var ky = (low - top) * 0.84 / (b[3] - b[1] > 60 ? b[3] - b[1] : 60.0);
    var k = kx < ky ? kx : ky;
    if (k > 0.83) { k = 0.83; }
    return new Eye((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, w / 2.0, (top + low) / 2.0, k, 0.0, top, low, w);
}

class Chart {
    // short pieces of lines: [[middle to the east, middle to the north, radius, kind, x, y, x, y, ...], ...] in metres
    var wide = [];              // for the whole day
    var near = [];              // for the walk, finer: it comes a moment later, see rest()

    private var mData;
    private var mNumbers;
    private var mList = [];     // the map that is being read
    private var mUnit;          // metres a step
    private var mKind = 0;      // of the line that is being read
    private var mRow = null;    // the piece of it that is being filled
    private var mAt = 0;        // where its next place goes
    private var mRest = 0;      // places of this line that are still to come
    private var mX = 0;
    private var mY = 0;
    private var mTimer = null;
    private var mHere = null;   // the pieces around us: [east, north, metres, pieces]

    const PIECE = 6;            // steps of a line in one piece, so that a page can leave out what it does not show

    // data: {"U": metres a step, "w": texts of the whole day, "u", "n": the same for the walk}
    function initialize(data) {
        mData = data;
        mUnit = data["U"];
        mNumbers = new Numbers(data["w"]);
    }

    // reads some hundred numbers, an even number of them. True when a map is complete: first the whole day, then the one for the walk
    function read(n) {
        var a = mNumbers.read(n);
        if (a != null) { fill(a); return false; }
        if (mData == null) { near = mList; mList = null; return true; }
        wide = mList;
        mList = [];
        mUnit = mData["u"];
        mNumbers = new Numbers(mData["n"]);
        mX = 0;
        mY = 0;
        mData = null;
        return true;
    }

    // the map for the walk is read bit by bit while the first page is on the screen
    function rest() {
        mTimer = new Timer.Timer();
        mTimer.start(method(:more), 60, true);
    }
    function more() {
        if (!read(300)) { return; }
        stop();
        WatchUi.requestUpdate();
    }
    function stop() {
        if (mTimer != null) { mTimer.stop(); mTimer = null; }
    }

    // a line is: kind, how many places, then steps to the east and to the north. So the numbers come in pairs
    private function fill(a) {
        var u = mUnit;
        var x = mX;
        var y = mY;
        var q = mRow;
        var at = mAt;
        var rest = mRest;
        var n = a.size();
        for (var i = 0; i < n; i += 2) {
            if (q == null) {
                mKind = a[i];
                rest = a[i + 1];
                q = piece(rest, 0);
                at = 4;
                continue;
            }
            x += a[i];
            y += a[i + 1];
            q[at] = x * u;
            q[at + 1] = y * u;
            at += 2;
            rest--;
            if (at < q.size()) { continue; }
            finish(q);
            if (rest == 0) { q = null; continue; }
            q = piece(rest, 1);         // the next piece begins where this one ends
            q[4] = x * u;
            q[5] = y * u;
            at = 6;
        }
        mX = x;
        mY = y;
        mRow = q;
        mAt = at;
        mRest = rest;
    }

    // a new piece. rest: places that are still to come, had: how many it shares with the piece before
    private function piece(rest, had) {
        var n = PIECE + 1 - had;
        if (mKind == LAKE || rest < n) { n = rest; }
        var q = new [4 + 2 * (n + had)];
        q[3] = mKind;
        return q;
    }

    // its middle and how far it reaches from there
    private function finish(q) {
        var a = q[4];
        var b = a;
        var c = q[5];
        var d = c;
        var n = q.size();
        for (var i = 6; i < n; i += 2) {
            var x = q[i];
            var y = q[i + 1];
            if (x < a) { a = x; } else if (x > b) { b = x; }
            if (y < c) { c = y; } else if (y > d) { d = y; }
        }
        q[0] = (a + b) * 0.5;
        q[1] = (c + d) * 0.5;
        a = b - q[0];
        c = d - q[1];
        q[2] = Math.sqrt(a * a + c * c);
        mList.add(q);
    }

    // the pieces that can come into sight during the next minutes, so that not every picture has to ask all of them
    private function around(e) {
        var d = e.reach * 1.5;
        var q = mHere;
        if (q != null) {
            var x = e.cx - q[0];
            var y = e.cy - q[1];
            if (Math.sqrt(x * x + y * y) + e.reach <= q[2] && q[2] <= d * 2) { return q[3]; }
        }
        var out = [];
        var n = near.size();
        var cx = e.cx;
        var cy = e.cy;
        for (var i = 0; i < n; i++) {
            q = near[i];
            var m = d + q[2];
            var x = q[0] - cx;
            var y = q[1] - cy;
            if (x < m && x > -m && y < m && y > -m) { out.add(q); }
        }
        mHere = [cx, cy, d, out];
        return out;
    }

    function draw(dc, e) {
        var close = e.k > 0.25 && near.size() > 0;
        var list = close ? around(e) : wide;
        var far = close && e.k < 0.45;
        var k = e.k;
        var s = e.s;
        var c = e.c;
        var ax = e.ox - e.cx * c + e.cy * s;
        var ay = e.oy + e.cx * s + e.cy * c;
        var top = e.top;
        var low = e.low;
        var side = 2 * e.ox;
        var kind = -1;
        var n = list.size();
        for (var i = 0; i < n; i++) {
            var q = list[i];
            var x = q[0];
            var y = q[1];
            var r = q[2] * k;
            var py = ay - x * s - y * c;
            if (py + r < top || py - r > low) { continue; }
            var px = ax + x * c - y * s;
            if (px + r < 0 || px - r > side) { continue; }
            if (q[3] != kind) {
                kind = q[3];
                dc.setColor(INK[kind], Graphics.COLOR_TRANSPARENT);
                dc.setPenWidth(PEN[kind]);
            }
            var last = q.size() - 2;
            if (kind == LAKE) {
                var p = new [last / 2 - 1];
                for (var j = 4; j <= last; j += 2) { p[j / 2 - 2] = [ax + q[j] * c - q[j + 1] * s, ay - q[j] * s - q[j + 1] * c]; }
                dc.fillPolygon(p);
                continue;
            }
            x = q[4];
            y = q[5];
            px = ax + x * c - y * s;
            py = ay - x * s - y * c;
            var j = 6;
            var qx;
            var qy;
            if (far && kind < 2) {              // contour lines seen from far away: every second place will do
                j += 2;
                while (j < last) {
                    x = q[j];
                    y = q[j + 1];
                    qx = ax + x * c - y * s;
                    qy = ay - x * s - y * c;
                    dc.drawLine(px, py, qx, qy);
                    px = qx;
                    py = qy;
                    j += 4;
                }
                j = last;
            }
            // two steps at a time, because this is where the time goes
            while (j < last) {
                x = q[j];
                y = q[j + 1];
                qx = ax + x * c - y * s;
                qy = ay - x * s - y * c;
                dc.drawLine(px, py, qx, qy);
                x = q[j + 2];
                y = q[j + 3];
                px = ax + x * c - y * s;
                py = ay - x * s - y * c;
                dc.drawLine(qx, qy, px, py);
                j += 4;
            }
            if (j == last) {
                x = q[j];
                y = q[j + 1];
                dc.drawLine(px, py, ax + x * c - y * s, ay - x * s - y * c);
            }
        }
        dc.setPenWidth(1);
    }
}

/* ---------- what lies on top of the land ---------- */

// the whole route in one colour, for the page with the whole day
function drawDay(dc, e) {
    var q = gLine.rough(4.0 / e.k);
    var p = pixels(e, q[1], q[2], 0, q[1].size() - 1, null);
    stroke(dc, e, p, 0x000000, 9);
    stroke(dc, e, p, RED, 5);
}

// The route around us: what is behind us dark, the next part bright and with arrowheads, what comes later in between. So nobody
// takes the wrong branch where the route crosses itself. s: where we are on it. heads: we are on it, so it can say: this way
function drawWay(dc, e, s, heads) {
    var l = gLine;
    var n = l.n;
    var a = l.indexAt(s);
    var b = l.indexAt(s + 700);
    if (b < n - 1) { b++; }
    var here = [l.between(l.x, s), l.between(l.y, s)];
    drawPart(dc, e, 0, a, here, 0x662222);
    if (b < n - 1) { drawPart(dc, e, b, n - 1, null, 0xBB2222); }
    var p = pixels(e, l.x, l.y, a + 1, b, here);
    stroke(dc, e, p, 0x000000, 12);
    stroke(dc, e, p, RED, 8);
    if (heads) { drawHeads(dc, e, p); }
}

// Places a to b of a line on the screen: [all x, all y, how many]. from: a place before the first one, or null.
// What is closer than three pixels to the place before is left out
function pixels(e, X, Y, a, b, from) {
    var s = e.s;
    var c = e.c;
    var ax = e.ox - e.cx * c + e.cy * s;
    var ay = e.oy + e.cx * s + e.cy * c;
    var P = new [b - a + 2];
    var Q = new [b - a + 2];
    var n = 0;
    var px = -999.0;
    var py = -999.0;
    if (from != null) {
        px = e.px(from[0], from[1]);
        py = e.py(from[0], from[1]);
        P[0] = px;
        Q[0] = py;
        n = 1;
    }
    for (var i = a; i <= b; i++) {
        var x = X[i];
        var y = Y[i];
        var qx = ax + x * c - y * s;
        var qy = ay - x * s - y * c;
        var dx = qx - px;
        var dy = qy - py;
        if (dx * dx + dy * dy < 9 && i < b) { continue; }
        P[n] = qx;
        Q[n] = qy;
        n++;
        px = qx;
        py = qy;
    }
    return [P, Q, n];
}

// those places as a line with round joints
function stroke(dc, e, p, color, width) {
    var P = p[0];
    var Q = p[1];
    var n = p[2];
    var top = e.top - width;
    var low = e.low + width;
    var r = width / 2.0 - 0.5;
    dc.setColor(color, Graphics.COLOR_TRANSPARENT);
    dc.setPenWidth(width);
    for (var i = 1; i < n; i++) {
        var a = Q[i - 1];
        var b = Q[i];
        if (a < top && b < top || a > low && b > low) { continue; }
        dc.drawLine(P[i - 1], a, P[i], b);
        dc.fillCircle(P[i], b, r);
    }
    dc.setPenWidth(1);
}

// a long part of the route, from point a to point b, without what is out of sight. to: a place after the last point, or null
function drawPart(dc, e, a, b, to, color) {
    var l = gLine;
    var X = l.x;
    var Y = l.y;
    var rings = l.rings();
    var k = e.k;
    var s = e.s;
    var c = e.c;
    var ax = e.ox - e.cx * c + e.cy * s;
    var ay = e.oy + e.cx * s + e.cy * c;
    var top = e.top - 3;
    var low = e.low + 3;
    var side = 2 * e.ox + 3;
    var px = null;
    var py = null;
    dc.setColor(color, Graphics.COLOR_TRANSPARENT);
    dc.setPenWidth(6);
    var last = to == null ? b : b + 1;
    for (var i = a; i <= last; i++) {
        if (i % 16 == 0 && i + 16 <= b) {
            var q = rings[i / 16];
            var r = q[2] * k;
            var v = ay - q[0] * s - q[1] * c;
            var u = ax + q[0] * c - q[1] * s;
            if (v + r < top || v - r > low || u + r < -3 || u - r > side) {
                // the piece that leads to this point may still be in sight
                if (px != null) { dc.drawLine(px, py, ax + X[i] * c - Y[i] * s, ay - X[i] * s - Y[i] * c); px = null; }
                i += 15;
                continue;
            }
        }
        var x = i > b ? to[0] : X[i];
        var y = i > b ? to[1] : Y[i];
        var qx = ax + x * c - y * s;
        var qy = ay - x * s - y * c;
        if (px != null) {
            var dx = qx - px;
            var dy = qy - py;
            if (i < last && dx * dx + dy * dy < 9) { continue; }       // closer than three pixels: the next one will do
            dc.drawLine(px, py, qx, qy);
            dc.fillCircle(qx, qy, 2.5);
        }
        px = qx;
        py = qy;
    }
    dc.setPenWidth(1);
}

// small arrowheads on the next part of the route: this way. p: that part in pixels
function drawHeads(dc, e, p) {
    var P = p[0];
    var Q = p[1];
    var n = p[2];
    var top = e.top + 8;
    var low = e.low - 8;
    var side = 2 * e.ox - 8;
    var next = 44.0;            // pixels to the next one
    dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
    for (var i = 1; i < n; i++) {
        var dx = P[i] - P[i - 1];
        var dy = Q[i] - Q[i - 1];
        var d = Math.sqrt(dx * dx + dy * dy);
        while (next <= d) {
            var x = P[i - 1] + dx * next / d;
            var y = Q[i - 1] + dy * next / d;
            next += 58;
            if (y < top || y > low || x < 8 || x > side) { continue; }
            var u = dx;
            var v = dy;
            if (d < 12) {       // a short step says little about the direction: its neighbours have a say
                var a = i > 1 ? i - 2 : 0;
                var b = i < n - 1 ? i + 1 : i;
                u = P[b] - P[a];
                v = Q[b] - Q[a];
            }
            var f = Math.sqrt(u * u + v * v);
            if (f < 1) { continue; }
            u = u * 9 / f;
            v = v * 9 / f;
            dc.fillPolygon([[x + u, y + v], [x - u * 0.8 - v * 0.72, y - v * 0.8 + u * 0.72], [x - u * 0.42, y - v * 0.42], [x - u * 0.8 + v * 0.72, y - v * 0.8 - u * 0.72]]);
        }
        next -= d;
    }
}

// huts, summits, passes, water and the rest, then the names that find room between them.
// whole: on the page with the whole day, where bus stops do not matter. us: our own place is in the middle
function drawPlaces(dc, e, most, whole, us) {
    var l = gLine;
    var w = 2 * e.ox;
    var m = scaleOf(e);
    var used = [[0, m[2] - w * 0.035, m[1] + m[0] * e.k + w * 0.15, e.low]];        // what no name may cover: left, top, right, bottom
    if (us) {
        used.add([e.ox - 20, e.oy - 22, e.ox + 20, e.oy + 20]);
        used.add([w * 0.838, w * 0.288, w, w * 0.382]);
    }
    var seen = [];
    var main = 0;
    var spots = l.spots();
    for (var i = 0; i < spots.size(); i++) {
        var q = spots[i];
        var x = e.px(q[0], q[1]);
        var y = e.py(q[0], q[1]);
        if (y < e.top + 6 || y > e.low - 6 || x < 12 || x > w - 12) { continue; }
        if (q[2][1] <= 3) { main++; }
        seen.add([x, y, q[2]]);
    }
    for (var i = 0; i < seen.size(); i++) {
        var q = seen[i];
        if (whole && main > 0 && q[2][1] > 3) { continue; }
        drawSign(dc, q[0], q[1], q[2][1]);
        used.add([q[0] - 9, q[1] - 9, q[0] + 9, q[1] + 9]);
    }
    var f = smallFace();
    var fh = dc.getFontHeight(f);
    for (var k = 0; k < 3 && most > 0; k++) {       // summits first, then huts and passes, then the rest
        for (var i = 0; i < seen.size() && most > 0; i++) {
            var q = seen[i][2];
            if (k != (q[1] == 2 ? 0 : (q[1] <= 3 ? 1 : 2)) || whole && main > 0 && k == 2 || q[1] == 6 && seen.size() > 2) { continue; }
            var tw = dc.getTextWidthInPixels(q[2], f);
            if (tw > w * 0.55) { continue; }
            var ty = seen[i][1] - fh / 2.0;
            if (ty < e.top + 1) { ty = e.top + 1; }
            if (ty + fh > e.low - 1) { ty = e.low - 1 - fh; }
            var a = halfWidth(w, ty + fh * 0.2);
            var b = halfWidth(w, ty + fh * 0.8);
            if (b < a) { a = b; }
            // to the right of the sign, or to the left of it
            for (var side = 0; side < 2; side++) {
                var tx = side == 0 ? seen[i][0] + 13 : seen[i][0] - 13 - tw;
                if (tx < w / 2 - a || tx + tw > w / 2 + a) { continue; }
                var free = true;
                for (var j = 0; j < used.size(); j++) {
                    var u = used[j];
                    if (tx < u[2] + 2 && tx + tw > u[0] - 2 && ty < u[3] && ty + fh > u[1]) { free = false; break; }
                }
                if (!free) { continue; }
                used.add([tx, ty, tx + tw, ty + fh]);
                dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
                dc.fillRoundedRectangle(tx - 3, ty, tw + 6, fh, 5);
                dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
                dc.drawText(tx, ty, f, q[2], Graphics.TEXT_JUSTIFY_LEFT);
                most--;
                break;
            }
        }
    }
}

// how far the screen reaches to both sides of its middle in this row, less a few pixels
function halfWidth(w, y) {
    var r = w / 2.0;
    if (!isRound()) { return r - 4; }
    var d = y - r;
    return d * d >= r * r ? 0.0 : Math.sqrt(r * r - d * d) - 5;
}

// a house, a mountain, a drop or a dot, a small one for a bus stop
function drawSign(dc, x, y, kind) {
    if (kind == 6) {
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x, y, 7);
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x, y, 4);
        return;
    }
    dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
    dc.fillCircle(x, y, 11);
    dc.setColor(kind == 4 ? 0x55AAFF : YELLOW, Graphics.COLOR_TRANSPARENT);
    if (kind == 1) { dc.fillPolygon([[x - 8, y], [x, y - 8], [x + 8, y], [x + 6, y], [x + 6, y + 7], [x - 6, y + 7], [x - 6, y]]); }
    else if (kind == 2) { dc.fillPolygon([[x - 8, y + 6], [x, y - 8], [x + 8, y + 6]]); }
    else if (kind == 4) { dc.fillCircle(x, y + 2, 5); dc.fillPolygon([[x - 5, y + 1], [x, y - 8], [x + 5, y + 1]]); }
    else { dc.fillCircle(x, y, 6); }
}

// the line that says how long a walk is on this map: [metres, its left end, its row]
function scaleOf(e) {
    var w = 2 * e.ox;
    var n = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
    var m = n[0];
    for (var i = 0; i < n.size(); i++) { if (n[i] * e.k <= w * 0.17) { m = n[i]; } }
    var y = e.low - w * 0.022;
    return [m, w / 2 - halfWidth(w, y) + w * 0.02, y];
}

// that line, and where north is
function drawScale(dc, e) {
    var w = 2 * e.ox;
    var q = scaleOf(e);
    var m = q[0];
    var x = q[1];
    var y = q[2];
    var len = m * e.k;
    var f = smallFace();
    var t = m < 1000 ? m + " m" : (m / 1000) + " km";
    var fh = dc.getFontHeight(f);
    dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
    dc.setPenWidth(7);
    dc.drawLine(x - 2, y, x + len + 2, y);
    dc.fillRoundedRectangle(x + len + 5, y - fh / 2, dc.getTextWidthInPixels(t, f) + 7, fh, 5);
    dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
    dc.setPenWidth(3);
    dc.drawLine(x, y, x + len, y);
    dc.setPenWidth(1);
    dc.drawText(x + len + 8, y, f, t, Graphics.TEXT_JUSTIFY_LEFT | Graphics.TEXT_JUSTIFY_VCENTER);
    if (e.s > 0.02 * e.k || e.s < -0.02 * e.k || e.c < 0) {
        var a = Math.atan2(-e.s, e.c);
        x = w * 0.885;
        y = w * 0.335;
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x, y, w * 0.047);
        dc.setColor(0xFF5555, Graphics.COLOR_TRANSPARENT);
        var r = w * 0.04;
        var sn = Math.sin(a);
        var cs = Math.cos(a);
        dc.fillPolygon([[x + sn * r, y - cs * r], [x + cs * r * 0.42, y + sn * r * 0.42], [x - cs * r * 0.42, y - sn * r * 0.42]]);
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        dc.fillPolygon([[x - sn * r, y + cs * r], [x + cs * r * 0.42, y + sn * r * 0.42], [x - cs * r * 0.42, y - sn * r * 0.42]]);
    }
}

// the face for names on the map: the narrow one where the watch has it
function smallFace() {
    if (Graphics has :getVectorFont) {
        if (gNarrow == null) { gNarrow = {}; }
        var f = narrowFace(27);
        if (f != null) { return f; }
    }
    return Graphics.FONT_XTINY;
}
`},"source/Guide.mc":{t:`// Where we are on the line, how far it is, where to turn, when to turn back, and when to speak up.
import Toybox.Activity;
import Toybox.Attention;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Position;
import Toybox.Sensor;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.Weather;
import Toybox.WatchUi;

class Guide {
    var line;
    var trace = null;       // finds our place on the line
    var s = 0.0;            // metres along the line
    var off = null;         // metres beside the line, null before the first fix
    var px = null;          // our place in metres
    var py = null;
    var nx = 0.0;           // nearest place on the line
    var ny = 0.0;
    var lat = null;
    var lon = null;
    var heading = null;     // direction of travel, radians from north
    var speed = null;       // metres a second
    var height = null;
    var joined = null;      // metres along the line where the walk met it, null before
    var lost = false;
    var arrived = false;
    var walking = false;    // START was pressed: only then the watch speaks up
    var over = false;       // the walk has been ended
    var home = false;       // on the way back to where the walk began
    var trial = false;      // a walk in fast motion, see Trial.mc: the places do not come from the satellites
    var note = null;        // short message on top of every page
    var noteUntil = 0;
    var factor = 1.0;       // our own pace against the plan

    private var mFrom;              // where this walk goes on, 0 for a new one
    private var mRound;             // start and finish lie side by side
    private var mArmed = false;     // on the route for a while: from now on 45 m beside it are too much
    private var mOut = 0.0;         // seconds beside the route
    private var mIn = 0;            // fixes in a row on it
    private var mWarnAt = 0;        // distance at the last alarm
    private var mWarnTime = 0;
    private var mCrux = -1;         // last hard section that was announced
    private var mTold = -1.0;       // place of the last turn that was announced
    private var mPlace = -1.0;      // last place that made a lap
    private var mSaved = 0;
    private var mMoved = 0.0;       // seconds in motion since the first fix on the line
    private var mStepX = null;      // place and time up to which they are counted
    private var mStepY = 0.0;
    private var mStepAt = 0;
    private var mPlan0 = null;      // planned minutes at that place
    private var mLast = null;       // when the satellites last said where we are
    private var mPulse = null;
    private var mBeat = 0;
    private var mDumbAt = null;     // when the watch last told that they are silent
    private var mDark = null;       // when the sun sets here, seconds since 1970
    private var mDarkAt = null;     // when that was looked up
    private var mUrged = 0;         // 1: it has said when to turn back, 2: that it is time now
    private var mAhead = -1;        // last place that was announced
    private var mHalf = false;      // halfway has been announced

    const DUMB = 25;        // seconds without a place before the page says so

    const LIMIT = 45;       // metres beside the line that still count as on it
    const TELL = 60;        // metres before a turn
    const LATE = 8;         // seconds beside the line before the alarm
    const SPARE = 1800;     // seconds of daylight to spare for those who turn back

    function initialize(l, at) {
        line = l;
        mFrom = at;
        var dx = l.x[0] - l.x[l.n - 1];
        var dy = l.y[0] - l.y[l.n - 1];
        mRound = dx * dx + dy * dy < 14400;
        enter(at);
    }

    // a walk begins, or goes on after some metres
    function enter(at) {
        trace = new Trace(line, at);
        s = at.toFloat();
        joined = null;
        lost = false;
        arrived = false;
        mArmed = at > 0;
        mOut = 0.0;
        mIn = 0;
        mCrux = -1;
        mTold = at > 0 ? s : -1.0;
        mPlace = -1.0;
        mMoved = 0.0;
        mStepX = null;
        mPlan0 = null;
        mUrged = 0;
        mAhead = -1;
        mHalf = at > line.length() * 0.45;
    }

    // START: what the satellites said on the way to the start does not count
    function begin() {
        enter(mFrom);
        go();
    }
    private function go() {
        walking = true;
        if (mPulse == null && !trial) {
            mPulse = new Timer.Timer();
            mPulse.start(method(:pulse), 5000, true);
        }
    }

    // the same walk on a line that has been turned round: who we are and how fast stays, the place begins anew
    function carry(was) {
        lat = was.lat;
        lon = was.lon;
        height = was.height;
        factor = was.factor;
        home = !was.home;
        was.close();
        go();
    }
    function close() {
        over = true;
        if (mPulse != null) { mPulse.stop(); mPulse = null; }
        if (gSky != null) { gSky.wake(); }
    }

    // Without satellites nobody calls this app, so every few seconds the page is drawn anyway. One short buzz says that they are gone.
    function pulse() {
        if (over) {
            close();
            return;
        }
        var now = System.getTimer();
        if (quiet() != null && (mDumbAt == null || now - mDumbAt > 600000)) {
            mDumbAt = now;
            buzz(false, :silent);
        }
        if (gSky != null) { gSky.tend(); }
        mBeat++;
        if (mBeat % 4 == 0) { evening(); }
        WatchUi.requestUpdate();
    }

    // says once that the daylight is too short for the whole way, and once more when it is time to turn back
    private function evening() {
        if (mUrged > 1 || lost || message() != null || talking()) { return; }
        var t = latest();
        if (t == null) { return; }
        var now = Time.now().value();
        if (t < now + 60) {
            var first = mUrged == 0;
            mUrged = 2;
            if (t > 0) { alarm("Turn back now", true, :turnback); }
            else if (first) { alarm("Dark before the end", true, :nolight); }
        } else if (mUrged == 0) {
            mUrged = 1;
            alarm("Turn back by " + clockText(new Time.Moment(t)), false, :nolight);
        }
    }

    // when the sun sets here, seconds since 1970, or null when the watch does not know
    function sunset() {
        if (lat == null || !(Weather has :getSunset)) { return null; }
        var now = System.getTimer();
        if (mDarkAt == null || now - mDarkAt > 900000) {
            mDarkAt = now;
            var p = new Position.Location({:latitude => lat, :longitude => lon, :format => :degrees});
            var v = Weather.getSunset(p, Time.now());
            // a watch that still runs on the time of another part of the world names the evening before
            if (v != null && v.value() < Time.now().value() - 43200) { v = Weather.getSunset(p, Time.now().add(new Time.Duration(86400))); }
            mDark = v == null ? null : v.value();
        }
        return mDark;
    }

    // When to turn back at the latest, so that the same way back is done half an hour before sunset: seconds since 1970.
    // null while the walk ends in daylight anyway or nobody knows, 0 when it is too late for that as well.
    function latest() {
        if (!walking || home || arrived || joined == null) { return null; }
        var dark = sunset();
        if (dark == null) { return null; }
        // seconds of daylight that are left. Small numbers: added to a time since 1970, a Float would be two minutes wrong
        var now = Time.now().value();
        var rest = dark - now;
        if (minutesLeft() * 60 <= rest) { return null; }
        rest -= SPARE;
        if (minutesBack() * 60 > rest) { return 0; }
        // the farthest place from which it still works
        var back = line.backs();
        var m = line.between(line.m, s);
        var a = line.indexAt(s);
        var b = line.n - 1;
        while (b - a > 1) {
            var c = (a + b) / 2;
            if ((line.m[c] - m + back[c]) * 6 * factor <= rest) { a = c; } else { b = c; }
        }
        var t = (line.m[a] - m) * 6 * factor;
        return now + (t > 0 ? t.toNumber() : 0);
    }

    // one line about the daylight: [text, colour], or null when the watch does not know when the sun sets
    function light() {
        if (trial) { return null; }
        var dark = sunset();
        if (dark == null) { return null; }
        var now = Time.now().value();
        if (now >= dark) { return ["It is dark", RED]; }
        var left = (dark - now) / 60;
        if (left >= minutesLeft()) { return ["Light for " + hoursText(left), GREY]; }
        var t = latest();
        if (t != null && t > 0) { return ["Turn back by " + clockText(new Time.Moment(t)), 0xFF5555]; }
        if (t != null && minutesBack() < minutesLeft()) { return ["Dark " + clockText(new Time.Moment(dark)) + ", back " + hoursText(minutesBack()), 0xFF5555]; }
        return ["Light for " + hoursText(left), 0xFF5555];
    }

    // seconds since the last place, or null while the satellites are there
    function quiet() {
        if (mLast == null || trial) { return null; }
        var t = (System.getTimer() - mLast) / 1000;
        return t > DUMB ? t : null;
    }

    function fix(info) {
        if (info == null || info.accuracy == null || info.accuracy < Position.QUALITY_POOR) { return; }
        var p = degreesOf(info.position);
        if (p == null) { return; }
        var a = Activity.getActivityInfo();
        if (a != null && a.altitude != null) { height = a.altitude; } else if (info.altitude != null) { height = info.altitude; }
        move(p[0], p[1], info.heading, info.speed, info.accuracy >= Position.QUALITY_GOOD ? 6 : (info.accuracy >= Position.QUALITY_USABLE ? 15 : 40), System.getTimer());
    }

    // separate from fix(), so that it can be tested without a satellite. acc: metres
    function move(la, lo, head, v, acc, now) {
        lat = la;
        lon = lo;
        speed = v;
        var moving = v == null || v > 0.3;
        heading = moving ? head : null;
        var dt = mLast == null ? 0.0 : (now - mLast) / 1000.0;
        mLast = now;
        trace.add(line.east(lo), line.north(la), acc, now, v, heading);
        px = trace.px;
        py = trace.py;
        if (trace.off == null) { return; }      // the first search is still on its way
        s = trace.s;
        off = trace.off;
        nx = line.between(line.x, s);
        ny = line.between(line.y, s);
        if (!walking) { return; }
        stride(now);
        if (joined == null) {
            if (off > 40) { return; }           // not on the way yet: nobody has left it
            joined = s;
        }
        var limit = acc * 1.5;
        if (limit < LIMIT) { limit = LIMIT; }
        if (!lost && off < limit) { learn(); }
        judge(now, dt, limit, moving);
        if (now - mSaved > 60000 && !lost && off < LIMIT && !trial) {
            mSaved = now;
            remember(s);
        }
    }

    // Time counts as walking as long as the place moves on, however slowly: for a slow walker on steep ground the
    // satellites report a speed of nothing. Who needs longer than eight seconds for a metre has rested.
    private function stride(now) {
        if (mStepX != null && !lost) {
            var dx = px - mStepX;
            var dy = py - mStepY;
            var d = Math.sqrt(dx * dx + dy * dy);
            if (d < 12) { return; }
            var t = (now - mStepAt) / 1000.0;
            mMoved += t > d * 8 ? d * 8 : t;
        }
        mStepX = px;
        mStepY = py;
        mStepAt = now;
    }

    // after twenty minutes of walking the plan learns from the real pace
    private function learn() {
        var plan = line.between(line.m, s) / 10.0;
        if (mPlan0 == null) { mPlan0 = plan; mMoved = 0.0; return; }
        var done = plan - mPlan0;
        if (done < 15) { return; }
        var f = (mMoved / 60.0) / done;
        if (f < 0.55) { f = 0.55; }
        if (f > 1.9) { f = 1.9; }
        factor = f;
    }

    private function judge(now, dt, limit, moving) {
        var on = s - joined;
        if ((on > 50 || on < -50) && off < 25) { mArmed = true; }
        // around the start people look for the path: twice the room
        if (off > (mArmed ? limit : limit * 2)) { mOut += dt > 30 ? 30 : dt; mIn = 0; } else { mIn++; mOut = 0.0; }
        if (!lost && mOut >= LATE && moving) {
            lost = true;
            mWarnAt = off;
            mWarnTime = now;
            alarm("Off the route", true, :off);
        } else if (lost && mIn >= 3) {
            lost = false;
            mPlan0 = line.between(line.m, s) / 10.0 - mMoved / 60.0 / factor;      // the way round says nothing about the pace
            alarm("Back on the route", false, :again);
        } else if (lost && (off > mWarnAt * 2 && off > mWarnAt + 60 || now - mWarnTime > 180000)) {
            mWarnAt = off;
            mWarnTime = now;
            alarm("Still off the route", true, :still);
        }
        if (lost || off > limit) { return; }
        // came to the start along the last part of a round tour
        if (mRound && !home && !arrived && togo() < 60 && joined > line.length() * 0.4 && on < line.length() * 0.5) {
            enter(0);
            alarm("The tour starts here", false, :start);
            return;
        }
        if (!arrived && togo() < 40 && s > line.length() * 0.5) {
            arrived = true;
            alarm("You are there", false, home ? :home : :there);
            return;
        }
        // a hut, a summit or a pass makes a new lap in the recording
        var w = line.places;
        for (var i = 0; i < w.size(); i++) {
            var p = w[i][0];
            if (p > s) { break; }
            if (s - p < 40 && p > mPlace && w[i][1] <= 3 && p > 200) { mPlace = p.toFloat(); if (gRec != null) { gRec.lap(); } }
        }
        var t = turn();
        if (t != null && t[0] < TELL && t[2] > mTold + 5) {
            mTold = t[2].toFloat();
            buzz(false, forkClip(t[0], t[1], t[3]));
            return;
        }
        if (talking()) { return; }
        var g = line.grades;
        for (var i = 0; i < g.size(); i++) {
            var d = g[i][0] - s;
            if (d > 160) { break; }
            if (d > 5 && i > mCrux && g[i][1] >= 3 && (i == 0 || g[i - 1][1] < g[i][1])) {
                mCrux = i;
                alarm("T" + g[i][1] + " in " + kmText(d), true, gradeClip(g[i][1]));
                return;
            }
        }
        if (t != null && t[0] < 110) { return; }        // the fork comes first
        // a hut, a summit, a pass or water ahead is worth a word, but no buzz: the map page shows the name anyway
        for (var i = mAhead + 1; i < w.size(); i++) {
            var d = w[i][0] - s;
            if (d > 150) { break; }
            mAhead = i;
            if (d > 40 && s > joined + 100 && gVoice != null && gVoice.say(placeClip(w[i][1]))) { return; }
        }
        if (!mHalf && s > line.length() / 2) {
            mHalf = true;
            if (!home && joined < line.length() * 0.4) { alarm("Halfway", false, :half); }
        }
    }

    // what comes now can wait for a second while the watch still speaks
    private function talking() { return gVoice != null && gVoice.busy(); }

    // the next fork: [metres to it, angle, its place, angle of the one that follows at once or null], or null
    function turn() {
        var v = line.turns;
        for (var i = 0; i < v.size(); i++) {
            if (v[i][0] > s - 6) { return [v[i][0] - s, v[i][1], v[i][0], i + 1 < v.size() && v[i + 1][0] - v[i][0] < TELL ? v[i + 1][1] : null]; }
        }
        return null;
    }

    // clip: the sentence for it, or null. A watch that speaks needs no tone
    function buzz(loud, clip) {
        if (Attention has :vibrate) {
            Attention.vibrate(loud ? [new Attention.VibeProfile(100, 450), new Attention.VibeProfile(0, 200), new Attention.VibeProfile(100, 450)] : [new Attention.VibeProfile(60, 250)]);
        }
        var spoken = gVoice != null && gVoice.say(clip);
        if (loud && !spoken && (Attention has :playTone)) { Attention.playTone(Attention.TONE_ALERT_HI); }
        if (Attention has :backlight) {
            try { Attention.backlight(true); } catch (e) { loud = false; }
        }
        WatchUi.requestUpdate();
    }

    function alarm(text, loud, clip) {
        note = text;
        noteUntil = System.getTimer() + (loud ? 9000 : 5000);
        buzz(loud, clip);
    }

    function message() {
        if (note != null && System.getTimer() > noteUntil) { note = null; }
        return note;
    }

    function togo() { return line.length() - s; }
    function minutesTo(d) { return (line.between(line.m, d) - line.between(line.m, s)) / 10.0 * factor; }
    function minutesLeft() { return minutesTo(line.length()); }
    // the same way back to where the day began
    function minutesBack() { return line.between(line.backs(), s) / 10.0 * factor; }
    function climbLeft() { return line.climbAfter(s); }

    // next place on the way, or null. A bus stop only counts where nothing else comes any more
    function next() {
        var w = line.places;
        var stop = null;
        for (var i = 0; i < w.size(); i++) {
            if (w[i][0] <= s + 30 || w[i][0] <= 60) { continue; }
            if (w[i][1] != 6) { return w[i]; }
            if (stop == null) { stop = w[i]; }
        }
        return stop;
    }
    // nearest hut or shelter in both directions: [behind, ahead]
    function roofs() {
        var a = null;
        var b = null;
        var w = line.places;
        for (var i = 0; i < w.size(); i++) {
            if (w[i][1] != 1) { continue; }
            if (w[i][0] <= s) { a = w[i]; } else if (b == null) { b = w[i]; }
        }
        return [a, b];
    }
    // metres to the first point of the day, null without a position
    function toStart() {
        if (px == null) { return null; }
        var dx = line.x[0] - px;
        var dy = line.y[0] - py;
        return Math.sqrt(dx * dx + dy * dy);
    }
    // direction back to the line, radians from north
    function way() { return Math.atan2(nx - px, ny - py); }
    // is somebody walking, so that the satellites know the direction?
    function walks() { return heading != null && (trial || speed == null || speed > 0.8); }
    // where the top of the watch points, radians from north, or null: for somebody who stands still the compass knows it
    function facing() {
        if (!walks() && !trial) {
            var i = Sensor.getInfo();
            if (i != null && i.heading != null) { return i.heading; }
        }
        return heading;
    }
}
`},"source/HeadlandApp.mc":{t:`// Headland on the watch: tours that live in the app, no phone and no signal needed.
import Toybox.Application;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Position;
import Toybox.System;
import Toybox.Timer;
import Toybox.WatchUi;

// everything that has to survive a change of the page
var gTour = null;      // the tour with its days
var gDay = 0;          // which day
var gBack = false;     // walked from the other end
var gHome = false;     // that walk had already turned back
var gLine = null;      // the line of the chosen day
var gGuide = null;     // where we are on that line
var gRec = null;       // the recording
var gLoader = null;    // reads the line of a day
var gSignal = null;    // the distress signal
var gVoice = null;     // speaks, on watches that can
var gMap = null;       // Garmin's map while it is on the screen
var gHere = null;      // last place the satellites gave us, [lat, lon]
var gSky = null;       // the satellites themselves

class HeadlandApp extends Application.AppBase {
    function initialize() { AppBase.initialize(); }

    function onStart(state) {
        gVoice = new Voice();
        gNorth = Application.Storage.getValue("north") == true;
        inbox();
    }

    // a route code arrives through the settings of this app on the phone
    function onSettingsChanged() {
        var n = inbox();
        if (n != null) { toast(n.length() > 0 ? "Saved: " + n : "The code is not complete"); }
        WatchUi.requestUpdate();
    }

    function onStop(state) {
        if (gSky != null) { gSky.off(); }
        if (gSignal != null) { gSignal.stop(); }
        if (gVoice != null) { gVoice.hush(); }
        if (gRec != null) { gRec.finish(true); }
        if (gHere != null) { Application.Storage.setValue("here", gHere); }
    }

    function onPosition(info) {
        if (info != null && info.accuracy != null && info.accuracy >= Position.QUALITY_POOR) {
            var d = degreesOf(info.position);
            if (d != null) {
                gSky.seen();
                if (gHere == null) { Application.Storage.setValue("here", d); }      // for the next time indoors
                gHere = d;
                if (gNear != null) { gNear.arrived(); }
            }
        }
        if (gGuide != null && !gGuide.over && !gGuide.trial) {
            gGuide.fix(info);
            if (gMap != null) { gMap.follow(); }
        }
        refresh();
    }

    function getInitialView() {
        gSky = new Sky(method(:onPosition));
        gSky.on();
        return [new StartPage(), new WatchUi.BehaviorDelegate()];
    }
}

// The first page only holds the name; the list of tours opens on top of it. Coming back here ends the app.
class StartPage extends WatchUi.View {
    var mTimer = null;
    var mOpen = false;

    function initialize() { View.initialize(); }

    function onShow() {
        if (mOpen) { System.exit(); }
        mTimer = new Timer.Timer();
        mTimer.start(method(:open), 250, false);
    }

    function open() {
        mOpen = true;
        var m = startMenu();
        WatchUi.pushView(m[0], m[1], WatchUi.SLIDE_LEFT);
    }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        blank(dc);
        dc.setColor(RED, Graphics.COLOR_TRANSPARENT);
        dc.fillPolygon([[w * 0.2, h * 0.52], [w * 0.38, h * 0.33], [w * 0.47, h * 0.42], [w * 0.6, h * 0.27], [w * 0.8, h * 0.52]]);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w * 0.5, h * 0.64, Graphics.FONT_MEDIUM, "Headland", CENTER);
    }
}
`},"source/Kit.mc":{t:`// Colours, texts and small drawings that all pages share.
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.WatchUi;

const RED = 0xFF0000;         // watches without AMOLED know 64 colours, all of these are among them or close
const YELLOW = 0xF5C518;
const BLUE = 0x0055AA;
const GREEN = 0x00AA55;
const GREY = 0xAAAAAA;
const DARK = 0x555555;
const CENTER = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;

function gradeColor(g) {
    if (g <= 0) { return 0xAAAAAA; }
    if (g == 1) { return 0x2FAA5F; }
    if (g == 2) { return 0xFFAA00; }
    if (g == 3) { return 0xFF5500; }
    return 0xAA55FF;
}

function blank(dc) {
    if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
    dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
    dc.clear();
}

// is the screen round? Asked only once, a real watch takes its time to answer
var gRound = null;
function isRound() {
    if (gRound == null) { gRound = System.getDeviceSettings().screenShape == System.SCREEN_SHAPE_ROUND; }
    return gRound;
}

// how wide a line of text may be at this height, so that a round screen does not cut it
function room(dc, y, font) {
    var w = dc.getWidth();
    if (!isRound()) { return w * 0.92; }
    var r = w / 2.0;
    var f = dc.getFontHeight(font) * 0.36;
    var a = y - f - r;
    var b = y + f - r;
    if (a < 0) { a = -a; }
    if (b < 0) { b = -b; }
    var d = a > b ? a : b;
    return d >= r ? 0.0 : 2.0 * Math.sqrt(r * r - d * d) - w * 0.05;
}

// the narrow face of the watch in just the size that makes the text fit, or null where it has none
var gNarrow = null;
function narrow(dc, font, text, max) {
    if (!(Graphics has :getVectorFont)) { return null; }
    var h = dc.getFontHeight(font);
    var size = (h * 0.8).toNumber();
    if (gNarrow == null) { gNarrow = {}; }
    var f = narrowFace(size);
    if (f == null) { return null; }
    var w = dc.getTextWidthInPixels(text, f);
    if (w <= max) { return f; }
    var small = (size * max / w).toNumber();
    if (small < size * 0.8) { small = (size * 0.8).toNumber(); }
    return narrowFace(small);
}
function narrowFace(size) {
    if (!gNarrow.hasKey(size)) {
        var f = null;
        try { f = Graphics.getVectorFont({:face => ["RobotoCondensedRegular", "RobotoCondensed", "RobotoCondensedBold", "RobotoRegular"], :size => size}); } catch (e) { f = null; }
        if (gNarrow.size() > 6) { gNarrow = {}; }
        gNarrow.put(size, f);
    }
    return gNarrow[size];
}

// a text in the middle: narrower and a little smaller when it is too wide, shortened only if that is not enough
function drawFit(dc, y, font, text) {
    var max = room(dc, y, font);
    var t = text;
    if (dc.getTextWidthInPixels(t, font) > max) {
        var f = narrow(dc, font, t, max);
        if (f != null) { font = f; }
    }
    if (dc.getTextWidthInPixels(t, font) > max) {
        while (t.length() > 3 && dc.getTextWidthInPixels(t + "..", font) > max) { t = t.substring(0, t.length() - 1); }
        t = t + "..";
    }
    dc.drawText(dc.getWidth() / 2, y, font, t, CENTER);
}

// an arrow that points to an angle in radians, 0 is up
function drawArrow(dc, x, y, r, a) {
    var c = Math.cos(a);
    var s = Math.sin(a);
    var shape = [[0, -r], [r * 0.72, r * 0.8], [0, r * 0.42], [-r * 0.72, r * 0.8]];
    var p = new [4];
    for (var i = 0; i < 4; i++) { p[i] = [x + shape[i][0] * c - shape[i][1] * s, y + shape[i][0] * s + shape[i][1] * c]; }
    dc.fillPolygon(p);
}

// a way that comes from below and bends by this angle in degrees, right is positive
function drawTurn(dc, x, y, r, deg) {
    var a = Math.toRadians(deg);
    var s = Math.sin(a);
    var c = Math.cos(a);
    var t = r * 0.3;
    dc.setPenWidth(t);
    dc.drawLine(x, y + r, x, y);
    dc.fillCircle(x, y, t / 2);
    var ex = x + s * r * 0.62;
    var ey = y - c * r * 0.62;
    dc.drawLine(x, y, ex, ey);
    dc.setPenWidth(1);
    var k = r * 0.46;
    dc.fillPolygon([[x + s * r * 1.12, y - c * r * 1.12], [ex + c * k, ey + s * k], [ex - c * k, ey - s * k]]);
}

// the band on top when there is something to say: no satellites, not on the route yet, beside it, a message, a turn
function drawNote(dc) {
    var w = dc.getWidth();
    var h = dc.getHeight();
    var g = gGuide;
    if (!g.walking) { return false; }
    var q = g.quiet();
    if (q != null) {                // the last place is old: no turn and no arrow until there is a new one
        dc.setColor(DARK, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, 0, w, h * 0.24);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.155, Graphics.FONT_TINY, "No GPS for " + (q < 90 ? q + " s" : (q / 60) + " min"));
        return true;
    }
    var t = g.message();
    if (g.lost || t == null && g.joined == null && g.off != null && g.off > 40) {
        dc.setColor(g.lost ? RED : BLUE, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, 0, w, h * 0.3);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        var f = g.facing();
        drawArrow(dc, w * 0.5, h * 0.105, h * 0.058, g.way() - (f == null ? 0 : f));
        drawFit(dc, h * 0.23, Graphics.FONT_TINY, kmText(g.off) + (f == null ? " off, north up" : " to the route"));
        return true;
    }
    if (t != null) {
        dc.setColor(t.substring(0, 1).equals("T") ? 0xAA00AA : GREEN, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, 0, w, h * 0.24);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.155, Graphics.FONT_TINY, t);
        return true;
    }
    var v = g.turn();
    if (v == null || v[0] > 90) { return false; }
    dc.setColor(BLUE, Graphics.COLOR_TRANSPARENT);
    dc.fillRectangle(0, 0, w, h * 0.27);
    dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
    var two = v[3] != null;         // another turn follows at once
    if (two) { drawTurn(dc, w * 0.74, h * 0.165, h * 0.046, v[3]); }
    drawTurn(dc, w * (two ? 0.28 : 0.38), h * 0.155, h * 0.068, v[1]);
    dc.drawText(w * (two ? 0.51 : 0.6), h * 0.16, Graphics.FONT_MEDIUM, v[0] < 12 ? "now" : kmText(v[0]), CENTER);
    return true;
}

// a dot below: red while recording, grey without
function drawRecording(dc) {
    var w = dc.getWidth();
    var h = dc.getHeight();
    dc.setColor(gRec != null && gRec.running() ? RED : DARK, Graphics.COLOR_TRANSPARENT);
    dc.fillCircle(w * 0.5, h * 0.965, h * 0.014);
}

// at the left edge, next to the buttons that change the page: how many pages there are and which one this is
function drawDots(dc, k) {
    if (!isRound()) { return; }
    var p = pages();
    var w = dc.getWidth();
    for (var i = 0; i < p.size(); i++) {
        var a = (i - (p.size() - 1) / 2.0) * 0.062;
        var x = w / 2 - Math.cos(a) * w * 0.474;
        var y = w / 2 + Math.sin(a) * w * 0.474;
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x, y, w * 0.016);
        dc.setColor(p[i] == k ? Graphics.COLOR_WHITE : 0x777777, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x, y, w * (p[i] == k ? 0.0125 : 0.0075));
    }
}

// marks the START button at the upper right of the watch
function drawStart(dc, color) {
    var w = dc.getWidth();
    if (!isRound()) { return; }
    dc.setColor(color, Graphics.COLOR_TRANSPARENT);
    dc.setPenWidth(w * 0.026);
    dc.drawArc(w / 2, w / 2, w * 0.482, Graphics.ARC_COUNTER_CLOCKWISE, 21, 39);
    dc.setPenWidth(1);
}

// at most 230 points of the line: all of them near one place, fewer far away
function polyline(color, width, mid) {
    var l = gLine;
    var p = new WatchUi.MapPolyline();
    p.setColor(color);
    p.setWidth(width);
    var a = mid == null ? 0 : mid - 70;
    var b = mid == null ? -1 : mid + 90;
    if (a < 0) { a = 0; }
    if (b > l.n - 1) { b = l.n - 1; }
    var rest = l.n - (b - a + 1);
    var most = mid == null ? 220 : 70;
    var skip = rest > most ? Math.ceil(rest / most.toFloat()).toNumber() : 1;
    for (var i = 0; i < l.n; i++) {
        if (i >= a && i <= b || i % skip == 0 || i == l.n - 1) { p.addLocation(l.location(i)); }
    }
    return p;
}
`},"source/Menus.mc":{t:`// Choosing a tour: near you, or by continent, region, tour and day.
import Toybox.Application;
import Toybox.Lang;
import Toybox.WatchUi;

function hoursText(min) {
    var m = min.toNumber();
    if (m < 0) { m = 0; }
    return Lang.format("$1$:$2$", [m / 60, (m % 60).format("%02d")]);
}

function kmText(metres) {
    if (metres < 1000) { return Lang.format("$1$ m", [((metres + 5) / 10).toNumber() * 10]); }
    return Lang.format("$1$ km", [(metres / 1000.0).format(metres < 100000 ? "%.1f" : "%.0f")]);
}

function tours(n) { return n == 1 ? "1 tour" : n + " tours"; }

// a short message over whatever is on the screen
function toast(text) {
    if (WatchUi has :showToast) { WatchUi.showToast(text, null); }
}

function voiceItem() { return new WatchUi.ToggleMenuItem("Voice", {:enabled => "Speaks", :disabled => "Silent"}, :voice, gVoice.on, {}); }

// resources: index = [[continent, region, tours], ...]; one list per region = [[name, metres, metres up, minutes, grade, days, number], ...]
function startMenu() {
    var index = WatchUi.loadResource(Rez.JsonData.index);
    if (index.size() == 1) { return areaMenu(index, 0); }
    var menu = new WatchUi.Menu2({:title => "Headland"});
    var last = Application.Storage.getValue("last");
    if (last != null && last.size() == 7 && (last[0] instanceof Lang.String ? Application.Storage.getValue(last[0]) != null : last[4] == DATA)) { menu.addItem(new WatchUi.MenuItem("Go on", last[3], "last", {})); }
    var names = [];
    var count = {};
    var all = 0;
    for (var i = 0; i < index.size(); i++) {
        var g = index[i][0];
        if (count.hasKey(g)) { count[g] += index[i][2]; } else { count.put(g, index[i][2]); names.add(g); }
        all += index[i][2];
    }
    if (all > 9) { menu.addItem(new WatchUi.MenuItem("Near me", "Starts around you", "near", {})); }
    if (names.size() == 1) {
        for (var i = 0; i < index.size(); i++) { menu.addItem(new WatchUi.MenuItem(index[i][1], tours(index[i][2]), i, {})); }
    } else {
        for (var i = 0; i < names.size(); i++) { menu.addItem(new WatchUi.MenuItem(names[i], tours(count[names[i]]), names[i], {})); }
    }
    var mine = routes().size();
    menu.addItem(new WatchUi.MenuItem("My routes", mine == 0 ? "From your phone" : (mine == 1 ? "1 route" : mine + " routes"), "mine", {}));
    if (gVoice.can()) { menu.addItem(voiceItem()); }
    menu.addItem(new WatchUi.MenuItem("Version " + WatchUi.loadResource(Rez.Strings.Version), tours(all) + " on the watch", :version, {}));      // so that everybody can see whether an update has arrived
    return [menu, new StartDelegate(index)];
}

function tourItem(e, extra) {
    var sub = extra == null ? kmText(e[1]) + "  " + (e[5] > 1 ? e[5] + " days" : hoursText(e[3]) + " h") + "  T" + e[4] : extra;
    return new WatchUi.MenuItem(e[0], sub, e[6], {});
}

function areaMenu(index, k) {
    var list = WatchUi.loadResource(areaId(k));
    var menu = new WatchUi.Menu2({:title => index[k][1]});
    for (var i = 0; i < list.size(); i++) { menu.addItem(tourItem(list[i], null)); }
    return [menu, new TourDelegate()];
}

class StartDelegate extends WatchUi.Menu2InputDelegate {
    var mIndex;

    function initialize(index) {
        Menu2InputDelegate.initialize();
        mIndex = index;
    }

    function onSelect(item) {
        var id = item.getId();
        var m;
        if (id == :voice) { gVoice.turn(item.isEnabled()); return; }
        if (id == :version) { return; }
        if (id instanceof Lang.Number) {
            m = areaMenu(mIndex, id);
        } else if (id.equals("last")) {
            var last = Application.Storage.getValue("last");
            gTour = new Tour(last[0]);
            startDay(last[1], last[2], last[5], last[6]);
            return;
        } else if (id.equals("mine")) {
            m = routeMenu();
        } else if (id.equals("near")) {
            openNear();
            return;
        } else {
            var menu = new WatchUi.Menu2({:title => id});
            for (var i = 0; i < mIndex.size(); i++) {
                if (mIndex[i][0].equals(id)) { menu.addItem(new WatchUi.MenuItem(mIndex[i][1], tours(mIndex[i][2]), i, {})); }
            }
            m = [menu, new StartDelegate(mIndex)];
        }
        WatchUi.pushView(m[0], m[1], WatchUi.SLIDE_LEFT);
    }
}

class TourDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }
    function onSelect(item) { openTour(item.getId()); }
}

function openTour(i) {
    gTour = new Tour(i);
    if (gTour.days.size() == 1) { startDay(0, 0, false, false); return; }
    var menu = new WatchUi.Menu2({:title => "Which day?"});
    for (var d = 0; d < gTour.days.size(); d++) {
        var day = gTour.days[d];
        menu.addItem(new WatchUi.MenuItem((d + 1) + "  " + day[0], kmText(day[1]) + "  " + hoursText(day[3]) + " h", d, {}));
    }
    WatchUi.pushView(menu, new DayDelegate(), WatchUi.SLIDE_LEFT);
}

class DayDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }
    function onSelect(item) { startDay(item.getId(), 0, false, false); }
}

// Reads the line of the day bit by bit, so that the watch stays awake, then shows the route.
function startDay(d, at, back, home) {
    if (d >= gTour.days.size()) { d = 0; at = 0; }
    gDay = d;
    gBack = back;
    gHome = home;
    var bar = new WatchUi.ProgressBar("Loading the route", 0.0);
    WatchUi.pushView(bar, new LoadDelegate(), WatchUi.SLIDE_LEFT);
    if (gChart != null) { gChart.stop(); }      // the map of the tour before, if it is still being read
    gChart = null;
    gLoader = new Loader(d, at, bar);
    gLoader.start();
}

class LoadDelegate extends WatchUi.BehaviorDelegate {
    function initialize() { BehaviorDelegate.initialize(); }
    function onBack() { return true; }
}
`},"source/Near.mc":{t:`// "Near me": the nearest starts. Satellites are not needed for it: indoors the list is for the last place the watch knows of.
import Toybox.Activity;
import Toybox.Application;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Position;
import Toybox.Timer;
import Toybox.Weather;
import Toybox.WatchUi;

var gNear = null;      // the list on the screen: it wants to know when the satellites answer

// degrees, or null when there is nothing in it: a watch without a position names a place beyond the pole
function degreesOf(place) {
    if (place == null) { return null; }
    var d = place.toDegrees();
    return d[0] > 89 || d[0] < -89 || d[0] == 0 && d[1] == 0 ? null : d;
}

// Where we are, or probably are: [latitude, longitude, true when the satellites say so], or null when nobody knows.
// Good enough for a list of tours, never for the way.
function whereabouts() {
    if (gHere != null) { return [gHere[0], gHere[1], true]; }
    var d = null;
    try {
        // the last place the watch had, in an activity or any other app
        var p = Position.getInfo();
        if (p != null && p.accuracy != null && p.accuracy >= Position.QUALITY_LAST_KNOWN) { d = degreesOf(p.position); }
        if (d == null) {
            var a = Activity.getActivityInfo();
            if (a != null) { d = degreesOf(a.currentLocation); }
        }
        // the place the weather of the watch is for: it comes from the phone
        if (d == null && (Weather has :getCurrentConditions)) {
            var w = Weather.getCurrentConditions();
            if (w != null) { d = degreesOf(w.observationLocationPosition); }
        }
    } catch (e) {
        d = null;
    }
    if (d == null) { d = Application.Storage.getValue("here"); }      // where this app last saw satellites
    return d == null ? null : [d[0], d[1], false];
}

// the twelve nearest starts as rows of a menu. at: see whereabouts(). near = flat list: lat and lon in 1/1000 degree, region, row
function nearItems(at) {
    var d = WatchUi.loadResource(Rez.JsonData.near);
    var kx = Math.cos(Math.toRadians(at[0])) * 111.2;
    var best = [];      // [km, region, row], sorted
    for (var i = 0; i < d.size(); i += 4) {
        var y = (d[i] / 1000.0 - at[0]) * 111.2;
        var x = d[i + 1] / 1000.0 - at[1];
        if (x > 180) { x -= 360; } else if (x < -180) { x += 360; }
        x = x * kx;
        var q = Math.sqrt(x * x + y * y);
        if (best.size() == 12 && q >= best[11][0]) { continue; }
        var j = best.size();
        if (j < 12) { best.add(null); } else { j = 11; }
        while (j > 0 && best[j - 1][0] > q) { best[j] = best[j - 1]; j--; }
        best[j] = [q, d[i + 2], d[i + 3]];
    }
    var seen = {};
    var out = [];
    for (var i = 0; i < best.size(); i++) {
        var a = best[i][1];
        if (!seen.hasKey(a)) { seen.put(a, WatchUi.loadResource(areaId(a))); }
        out.add(tourItem(seen[a][best[i][2]], awayText(best[i][0], at[2])));
    }
    return out;
}

// "6.1 km away", or "about 6 km away" as long as the place is not sure
function awayText(km, sure) {
    if (sure) { return km.format(km < 10 ? "%.1f" : "%.0f") + " km away"; }
    return km < 1 ? "very close" : "about " + km.format("%.0f") + " km away";
}

function openNear() {
    var at = whereabouts();
    if (at == null) {
        WatchUi.pushView(new NearWait(), new WatchUi.BehaviorDelegate(), WatchUi.SLIDE_LEFT);
    } else {
        gNear = new NearDelegate(at);
        WatchUi.pushView(gNear.mMenu, gNear, WatchUi.SLIDE_LEFT);
    }
}

// nobody knows yet where we are: the page waits for the satellites, then the list opens by itself
class NearWait extends WatchUi.View {
    private var mTimer = null;
    private var mBeat = 0;

    function initialize() { View.initialize(); }

    function onShow() {
        mTimer = new Timer.Timer();
        mTimer.start(method(:beat), 600, true);
    }

    function onHide() {
        if (mTimer != null) { mTimer.stop(); mTimer = null; }
        gSky.wake();
    }

    function beat() {
        gSky.tend();
        mBeat++;
        var at = whereabouts();
        if (at == null) { WatchUi.requestUpdate(); return; }
        onHide();
        gNear = new NearDelegate(at);
        WatchUi.switchToView(gNear.mMenu, gNear, WatchUi.SLIDE_IMMEDIATE);
    }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        blank(dc);
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.2, Graphics.FONT_XTINY, "Near me");
        for (var i = 0; i < 3; i++) {
            dc.setColor(mBeat % 3 == i ? YELLOW : DARK, Graphics.COLOR_TRANSPARENT);
            dc.fillCircle(w * (0.42 + i * 0.08), h * 0.35, w * 0.018);
        }
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.47, Graphics.FONT_TINY, "Looking for satellites");
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.61, Graphics.FONT_XTINY, "Outside it takes a minute.");
        drawFit(dc, h * 0.69, Graphics.FONT_XTINY, "The list opens by itself.");
    }
}

class NearDelegate extends WatchUi.Menu2InputDelegate {
    var mMenu;
    private var mSure;

    function initialize(at) {
        Menu2InputDelegate.initialize();
        mSure = at[2];
        mMenu = new WatchUi.Menu2({:title => "Near me"});
        var l = nearItems(at);
        for (var i = 0; i < l.size(); i++) { mMenu.addItem(l[i]); }
    }

    // the satellites have answered: the rows change where they stand, so nobody loses the place in the list
    function arrived() {
        if (mSure) { return; }
        mSure = true;
        var l = nearItems(whereabouts());
        for (var i = 0; i < l.size(); i++) { mMenu.updateItem(l[i], i); }
        WatchUi.requestUpdate();
    }

    function onSelect(item) { openTour(item.getId()); }
    function onBack() { gNear = null; WatchUi.popView(WatchUi.SLIDE_RIGHT); }
}
`},"source/Pages.mc":{t:`// The pages. Before the walk: route, profile, summits, help. On the walk: map, figures, summits, your walk, profile, help.
// Up and down change the page, START starts and pauses, BACK ends.
import Toybox.Activity;
import Toybox.Application;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Position;
import Toybox.System;
import Toybox.Time;
import Toybox.Time.Gregorian;
import Toybox.Timer;
import Toybox.WatchUi;

const ROUTE = 0;
const MAP = 1;
const FIGURES = 2;
const WALK = 3;
const PROFILE = 4;
const HELP = 5;
const SUMMITS = 6;
const GARMIN = 7;

function pages() {
    var out = gGuide.walking ? [MAP, FIGURES] : [ROUTE, PROFILE];
    if (gLine.peaks.size() > 0) { out.add(SUMMITS); }
    if (gGuide.walking) { out.add(WALK); out.add(PROFILE); }
    out.add(GARMIN);
    out.add(HELP);
    return out;
}

function showPage(k, first) {
    var v;
    if (k == ROUTE) { v = new RoutePage(); }
    else if (k == MAP) { v = new MapPage(); }
    else if (k == FIGURES) { v = new FigurePage(); }
    else if (k == WALK) { v = new WalkPage(); }
    else if (k == PROFILE) { v = new ProfilePage(); }
    else if (k == SUMMITS) { v = new SummitPage(); }
    else if (k == GARMIN) { v = new GarminPage(); }
    else { v = new HelpPage(); }
    WatchUi.switchToView(v, new PageDelegate(k, v), first ? WatchUi.SLIDE_LEFT : WatchUi.SLIDE_IMMEDIATE);
}

function turnPage(k, by) {
    var p = pages();
    var i = p.indexOf(k);
    showPage(i < 0 ? p[0] : p[(i + by + p.size()) % p.size()], false);
}

function begin(record) {
    gGuide.begin();
    if (record) { gRec.start(); }
    gVoice.say(:go);
    showPage(MAP, true);
}

/* ---------- pages that take the watch a moment to draw ---------- */
// They are drawn again when there is something new to see, not with every word from the satellites: so the buttons answer at once
// and the battery lasts longer
var gSlow = null;               // such a page while it is on the screen

// a new place has come
function refresh() {
    if (gSlow == null || gSlow.stale()) { WatchUi.requestUpdate(); }
}

class SlowPage extends WatchUi.View {
    var mX = null;              // where we were in the last picture, null for no place
    var mY = 0.0;
    var mMood = -1;             // what else it depended on
    var mWhen = 0;

    function initialize() { View.initialize(); }
    function onShow() { gSlow = self; }
    function onHide() { if (gSlow == self) { gSlow = null; } }

    private function mood() {
        var g = gGuide;
        return (g.off == null ? 0 : 1) + (g.joined == null ? 0 : 2) + (g.lost ? 4 : 0) + (g.message() == null ? 0 : 8) + (g.arrived ? 16 : 0) + (g.px == null ? 0 : 32);
    }

    // at the end of every picture
    function drawn() {
        mX = gGuide.px;
        mY = gGuide.py;
        mMood = mood();
        mWhen = System.getTimer();
    }

    // is the last picture out of date? k: pixels a metre, rest: milliseconds after which it is drawn in any case
    function moved(k, rest) {
        var g = gGuide;
        if (mMood != mood() || System.getTimer() - mWhen > rest) { return true; }
        if (g.px == null || mX == null) { return false; }
        var x = (g.px - mX) * k;
        var y = (g.py - mY) * k;
        return x * x + y * y > 8;
    }
}

/* ---------- before the walk: the whole day ---------- */
class RoutePage extends SlowPage {
    function initialize() { SlowPage.initialize(); }
    function stale() { return moved(0.05, 9000); }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var l = gLine;
        var g = gGuide;
        var day = gTour.days[gDay];
        blank(dc);
        var e = wholeDay(w, h, h * 0.235, h * 0.745);
        dc.setClip(0, e.top, w, e.low - e.top);
        if (gChart != null) { gChart.draw(dc, e); }
        drawDay(dc, e);
        drawPlaces(dc, e, 3, true, false);
        drawEnds(dc, e);
        if (g.px != null && g.off != null && e.sees(g.px, g.py)) { drawSelf(dc, e.px(g.px, g.py), e.py(g.px, g.py), g.heading); }
        drawScale(dc, e);
        dc.clearClip();
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.11, Graphics.FONT_XTINY, kmText(l.length()) + "  " + hoursText(l.minutes()) + " h  " + l.climbAfter(0).toNumber() + " m up");
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.185, Graphics.FONT_XTINY, gTour.days.size() > 1 ? (gDay + 1) + "  " + day[0] : gTour.name);
        var d = g.toStart();
        var near = d != null && (d < 150 || g.off != null && g.off < 60);
        dc.setColor(near ? 0x55FFAA : GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.795, Graphics.FONT_XTINY, d == null ? "Waiting for GPS" : (near ? "GPS ready" : "Start " + kmText(d) + " away"));
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.88, Graphics.FONT_TINY, "Press START");
        drawStart(dc, 0x55FFAA);
        drawDots(dc, ROUTE);
        drawn();
    }
}

// where it begins and where it ends: a green dot, and a white square when that is somewhere else
function drawEnds(dc, e) {
    var l = gLine;
    var n = l.n - 1;
    var dx = l.x[0] - l.x[n];
    var dy = l.y[0] - l.y[n];
    if ((dx * dx + dy * dy) * e.k * e.k > 400 && e.sees(l.x[n], l.y[n])) {
        var x = e.px(l.x[n], l.y[n]);
        var y = e.py(l.x[n], l.y[n]);
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(x - 9, y - 9, 18, 18);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(x - 6, y - 6, 12, 12);
    }
    if (!e.sees(l.x[0], l.y[0])) { return; }
    var x = e.px(l.x[0], l.y[0]);
    var y = e.py(l.x[0], l.y[0]);
    dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
    dc.fillCircle(x, y, 11);
    dc.setColor(0x55FFAA, Graphics.COLOR_TRANSPARENT);
    dc.fillCircle(x, y, 8);
}

// us: an arrow when somebody knows where we are going, otherwise a dot
function drawSelf(dc, x, y, a) {
    dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
    if (a == null) {
        dc.fillCircle(x, y, 13);
        dc.setColor(0x55AAFF, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x, y, 9);
        return;
    }
    drawArrow(dc, x, y, 27, a);
    dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
    drawArrow(dc, x, y, 20, a);
}

/* ---------- on the walk: our own map. We stand below its middle, and up is where we go ---------- */
class MapPage extends SlowPage {
    private var mE = 0.0;           // where up is, calmed: part to the east and part to the north
    private var mN = 1.0;
    private var mTurned = false;    // somebody has said where it is
    private var mUp = null;         // where it was in the last picture, radians from north
    private var mK = null;          // pixels a metre, on the way to what they should be
    private var mTimer = null;
    private var mWide = 454;        // of the screen
    private var mFar = false;       // the route is too far away for a map of this place

    function initialize() { SlowPage.initialize(); }

    function onShow() {
        SlowPage.onShow();
        mTimer = new Timer.Timer();
        mTimer.start(method(:beat), 400, true);
    }

    function onHide() {
        if (mTimer != null) { mTimer.stop(); mTimer = null; }
        SlowPage.onHide();
    }

    // who stands still and turns round wants the map to turn as well, without waiting for a new place
    function beat() {
        var g = gGuide;
        if (!g.over && !g.walks() && stale()) { WatchUi.requestUpdate(); }
    }

    function stale() {
        aim();
        if (mFar) { return moved(0.05, 9000) || turned() > 0.07; }
        if (mK == null) { return true; }
        var f = mK * span() * 2 / mWide;            // 1 when the map is as near as it should be
        return f > 1.04 || f < 0.96 || moved(mK, 2900) || turned() > 0.07;
    }

    // the way we face, calmed: a little sway slowly, a real turn at once
    private function aim() {
        var a = gGuide.facing();
        if (a == null) { return; }
        var e = Math.sin(a);
        var n = Math.cos(a);
        var k = !mTurned ? 1.0 : (e * mE + n * mN < 0.8 * Math.sqrt(mE * mE + mN * mN) ? 0.85 : (gGuide.trial ? 0.7 : 0.4));
        mE += (e - mE) * k;
        mN += (n - mN) * k;
        mTurned = true;
    }

    // how far that has turned since the last picture, in radians
    private function turned() {
        if (!mTurned) { return 0.0; }
        if (mUp == null) { return 9.0; }
        var d = Math.atan2(mE, mN) - mUp;
        if (d < 0) { d = -d; }
        return d > Math.PI ? 2 * Math.PI - d : d;
    }

    // metres from the middle to the side of the screen: nearer before a turn, farther when the route is not in sight
    private function span() {
        var g = gGuide;
        if (g.off != null && (g.lost || g.joined == null) && g.off * 2.2 > gSpan) { return g.off * 2.2; }
        var t = g.joined == null ? null : g.turn();
        return t != null && t[0] < 70 && gSpan > 170 ? 170.0 : gSpan;
    }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var g = gGuide;
        var l = gLine;
        var top = h * 0.2;
        var low = h * 0.8;
        var here = g.px != null && g.off != null;
        var far = here && g.off > 3000;
        var e;
        mWide = w;
        mFar = far;
        blank(dc);
        if (!mTurned) { aim(); }
        var up = mTurned ? Math.atan2(mE, mN) : null;
        mUp = up;
        if (far) {
            e = wholeDay(w, h, h * 0.3, low);
        } else {
            var k = w / 2.0 / span();
            if (mK == null) { mK = k; } else { mK += (k - mK) * 0.45; }
            var i = l.indexAt(g.s);
            var still = gNorth || up == null;
            e = new Eye(here ? g.px : l.x[i], here ? g.py : l.y[i], w / 2.0, h * (still ? 0.5 : 0.6), mK, still ? 0.0 : up, top, low, w);
        }
        dc.setClip(0, e.top, w, e.low - e.top);
        if (gChart != null) { gChart.draw(dc, e); }
        if (far) {
            drawDay(dc, e);
            drawEnds(dc, e);
        } else {
            drawWay(dc, e, g.s, g.joined != null && !g.lost);
            if (here && g.off > 40) { drawBack(dc, e); }
            drawPlaces(dc, e, 4, false, here);
            drawEnds(dc, e);
            if (here) { drawSelf(dc, e.ox, e.oy, gNorth ? up : (up == null ? null : 0.0)); }
        }
        drawScale(dc, e);
        dc.clearClip();
        if (!drawNote(dc)) {
            var paused = gRec != null && gRec.session != null && !gRec.running();
            dc.setColor(paused ? 0xFFAA00 : Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.125, Graphics.FONT_TINY, paused ? "Paused" : (g.off == null ? "Waiting for GPS" : kmText(g.togo()) + "  " + hoursText(g.minutesLeft()) + " h"));
        }
        drawDots(dc, MAP);
        drawn();
        if (far) {
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            var may = mayTry();
            drawFit(dc, h * 0.853, Graphics.FONT_XTINY, may ? "Hold UP for" : (gRec.running() ? "Still recording." : "Not recording."));
            drawFit(dc, h * 0.925, Graphics.FONT_XTINY, may ? "a trial walk" : "BACK ends it");
            return;
        }
        var p = g.next();
        if (p != null) {
            dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.85, Graphics.FONT_XTINY, p[2]);
            dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.925, Graphics.FONT_XTINY, kmText(p[0] - g.s));
        } else if (g.trial) {
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.865, Graphics.FONT_XTINY, "Trial walk");
        }
    }
}

// the shortest way back to the route, in dashes
function drawBack(dc, e) {
    var g = gGuide;
    var x = e.px(g.px, g.py);
    var y = e.py(g.px, g.py);
    var dx = e.px(g.nx, g.ny) - x;
    var dy = e.py(g.nx, g.ny) - y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 30) { return; }
    dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
    dc.setPenWidth(4);
    for (var i = 26.0; i < d && i < 700; i += 18) {
        var j = i + 9 > d ? d : i + 9;
        dc.drawLine(x + dx * i / d, y + dy * i / d, x + dx * j / d, y + dy * j / d);
    }
    dc.setPenWidth(1);
}

/* ---------- Garmin's map, for watches that have one of this part of the world ---------- */
// On a real watch it takes what it is told when it opens and may ignore everything after that. So on the walk a new one opens when we have left the middle.
class GarminPage extends WatchUi.MapView {
    private var mX = null;          // the place in the middle, in metres, null for the whole route
    private var mY = null;
    private var mAt = 0;

    function initialize() {
        MapView.initialize();
        setMapMode(WatchUi.MAP_MODE_PREVIEW);
        var d = System.getDeviceSettings();
        var w = d.screenWidth;
        var h = d.screenHeight;
        var l = gLine;
        var g = gGuide;
        var marks = [];
        mAt = System.getTimer();
        if (g.walking && g.px != null && g.off != null && g.off < 3000) {
            mX = g.px;
            mY = g.py;
            setScreenVisibleArea(0, (h * 0.2).toNumber(), w, h);
            setPolyline(polyline(RED, 6, l.indexAt(g.s)));
            mark(marks, mX, mY, "Here");
            for (var i = 0; i < l.places.size() && marks.size() < 9; i++) {
                var at = l.indexAt(l.places[i][0]);
                mark(marks, l.x[at], l.y[at], l.places[i][2]);
            }
        } else {
            setScreenVisibleArea((w * 0.14).toNumber(), (h * 0.24).toNumber(), (w * 0.86).toNumber(), (h * 0.84).toNumber());
            setPolyline(polyline(RED, 4, null));
            mark(marks, l.x[0], l.y[0], "Start");
        }
        setMapMarker(marks);
        frame();
    }

    private function mark(out, x, y, text) {
        var k = new WatchUi.MapMarker(gLine.place(x, y));
        k.setIcon(WatchUi.MAP_MARKER_ICON_PIN, 0, 0);
        k.setLabel(text);
        out.add(k);
    }

    function frame() {
        var l = gLine;
        if (mX != null) {
            setMapVisibleArea(l.place(mX - gSpan, mY + gSpan * 0.8), l.place(mX + gSpan, mY - gSpan * 0.8));
            return;
        }
        var b = l.box();
        setMapVisibleArea(l.place(b[0], b[3]), l.place(b[2], b[1]));
    }

    function onShow() { MapView.onShow(); gMap = self; }
    function onHide() {
        if (gMap == self) { gMap = null; }
        MapView.onHide();
    }

    // called with every new place, never while the page is being drawn
    function follow() {
        var g = gGuide;
        if (!g.walking || g.px == null || g.off == null || g.off > 3000 || getMapMode() == WatchUi.MAP_MODE_BROWSE || System.getTimer() - mAt < 8000) { return; }
        var dx = mX == null ? 9999.0 : g.px - mX;
        var dy = mX == null ? 0.0 : g.py - mY;
        if (dx * dx + dy * dy > gSpan * gSpan * 0.2) { showPage(GARMIN, false); }
    }

    function onUpdate(dc) {
        MapView.onUpdate(dc);
        if (getMapMode() == WatchUi.MAP_MODE_BROWSE) { return; }
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        var w = dc.getWidth();
        var h = dc.getHeight();
        drawDots(dc, GARMIN);
        if (gGuide.walking && drawNote(dc)) { return; }
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, 0, w, h * 0.19);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.125, Graphics.FONT_XTINY, "Garmin's map");
    }
}

function drawCell(dc, x, y, value, label) {
    dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
    dc.drawText(x, y, Graphics.FONT_MEDIUM, value, CENTER);
    dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
    dc.drawText(x, y + dc.getFontHeight(Graphics.FONT_MEDIUM) * 0.58, Graphics.FONT_XTINY, label, CENTER);
}

function clockText(moment) {
    var i = Gregorian.info(moment, Time.FORMAT_SHORT);
    return i.hour + ":" + i.min.format("%02d");
}

/* ---------- what lies ahead ---------- */
class FigurePage extends WatchUi.View {
    function initialize() { View.initialize(); }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var g = gGuide;
        blank(dc);
        var m = g.minutesLeft();
        if (!drawNote(dc)) {
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.115, Graphics.FONT_XTINY, "There at " + clockText(Time.now().add(new Time.Duration((m * 60).toNumber()))));
        }
        drawCell(dc, w * 0.29, h * 0.325, kmText(g.togo()), "to go");
        drawCell(dc, w * 0.71, h * 0.325, hoursText(m), "time to go");
        drawCell(dc, w * 0.29, h * 0.525, g.climbLeft().toNumber() + " m", "to climb");
        drawCell(dc, w * 0.71, h * 0.525, (g.height == null ? gLine.between(gLine.z, g.s) : g.height).toNumber() + " m", "height");
        dc.setColor(DARK, Graphics.COLOR_TRANSPARENT);
        dc.drawLine(w * 0.1, h * 0.67, w * 0.9, h * 0.67);
        var p = g.next();
        if (p != null) {
            dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.728, Graphics.FONT_TINY, p[2]);
            dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.808, Graphics.FONT_XTINY, kmText(p[0] - g.s) + "  " + hoursText(g.minutesTo(p[0])));
        }
        var light = g.light();          // enough daylight, or when to turn back
        if (light != null) {
            dc.setColor(light[1], Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.888, Graphics.FONT_XTINY, light[0]);
        }
        drawRecording(dc);
        drawDots(dc, FIGURES);
    }
}

/* ---------- what you have done ---------- */
class WalkPage extends WatchUi.View {
    function initialize() { View.initialize(); }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        blank(dc);
        var a = Activity.getActivityInfo();
        var on = gRec != null && gRec.session != null;
        if (!drawNote(dc)) {
            dc.setColor(on ? (gRec.running() ? 0xFF5555 : 0xFFAA00) : GREY, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.13, Graphics.FONT_XTINY, on ? (gRec.running() ? "Recording" : "Paused") : "Not recording");
        }
        var t = a == null || a.timerTime == null ? 0 : a.timerTime / 60000;
        drawCell(dc, w * 0.29, h * 0.335, hoursText(t), "walking");
        drawCell(dc, w * 0.71, h * 0.335, kmText(a == null || a.elapsedDistance == null ? 0 : a.elapsedDistance), "distance");
        drawCell(dc, w * 0.29, h * 0.545, a == null || a.currentHeartRate == null ? "--" : a.currentHeartRate.toString(), "heart rate");
        drawCell(dc, w * 0.71, h * 0.545, (a == null || a.totalAscent == null ? 0 : a.totalAscent.toNumber()) + " m", "climbed");
        dc.setColor(DARK, Graphics.COLOR_TRANSPARENT);
        dc.drawLine(w * 0.1, h * 0.7, w * 0.9, h * 0.7);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        var c = System.getClockTime();
        dc.drawText(w * 0.5, h * 0.782, Graphics.FONT_MEDIUM, c.hour + ":" + c.min.format("%02d"), CENTER);
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.88, Graphics.FONT_XTINY, System.getSystemStats().battery.format("%d") + " % battery");
        drawRecording(dc);
        drawDots(dc, WALK);
    }
}

/* ---------- height profile ---------- */
class ProfilePage extends SlowPage {
    private var mTop = null;        // for every column of the picture: the row of the ground
    private var mInk = null;        // and the colour of its grade
    private var mK = 1.0;           // pixels a metre of the way

    function initialize() { SlowPage.initialize(); }
    function stale() { return moved(mK, 2900); }

    // the picture of the heights stays the same: it is worked out once
    private function survey(n, wide, y0, k) {
        var l = gLine;
        var g = l.grades;
        var total = l.length();
        var i = 0;
        var j = 0;
        var q = 0;
        mTop = new [n];
        mInk = new [n];
        for (var c = 0; c < n; c++) {
            var d = total * c * wide;
            while (i < l.n - 2 && l.s[i + 1] <= d) { i++; }
            while (j < g.size() && g[j][0] <= d) { q = g[j][1]; j++; }
            var w = l.s[i + 1] - l.s[i];
            var f = w > 0 ? (d - l.s[i]) / w : 0.0;
            mTop[c] = y0 - (l.z[i] + (l.z[i + 1] - l.z[i]) * f - l.lo) * k;
            mInk[c] = gradeColor(q);
        }
    }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var l = gLine;
        var g = gGuide;
        blank(dc);
        var x0 = (w * 0.1).toNumber();
        var x1 = (w * 0.9).toNumber();
        var y0 = h * 0.68;
        var span = l.hi - l.lo;
        if (span < 150) { span = 150; }
        var k = h * 0.34 / span;
        var step = w > 300 ? 3 : 2;
        var n = (x1 - x0 + step - 1) / step;
        mK = (x1 - x0) / l.length();
        if (mTop == null) { survey(n, step * 1.0 / (x1 - x0), y0, k); }
        var here = x0 + g.s * mK;
        var top = mTop;
        // the ground: what lies behind us in another colour
        var x = x0;
        var color = -1;
        for (var c = 0; c < n; c++) {
            var q = g.walking && x < here ? 0x883322 : 0x3A3F44;
            if (q != color) { color = q; dc.setColor(q, Graphics.COLOR_TRANSPARENT); }
            dc.fillRectangle(x, top[c], step, y0 - top[c] + 1);
            x += step;
        }
        // its edge in the colour of the grade
        x = x0;
        color = -1;
        for (var c = 0; c < n; c++) {
            if (mInk[c] != color) { color = mInk[c]; dc.setColor(color, Graphics.COLOR_TRANSPARENT); }
            dc.fillRectangle(x, top[c] - 4, step, 5);
            x += step;
        }
        if (g.walking) {
            var now = y0 - (l.between(l.z, g.s) - l.lo) * k;
            dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(here - 1, h * 0.32, 3, y0 - h * 0.32);
            dc.fillCircle(here, now, h * 0.02);
        }
        if (!drawNote(dc)) {
            dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            dc.drawText(w * 0.5, h * 0.14, Graphics.FONT_MEDIUM, (g.walking ? l.between(l.z, g.s).toNumber() : l.hi) + " m", CENTER);
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.235, Graphics.FONT_XTINY, g.walking ? l.lo + " to " + l.hi + " m" : "highest point");
        }
        var q = g.walking ? l.gradeAt(g.s) : hardest();
        dc.setColor(gradeColor(q), Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.755, Graphics.FONT_TINY, (g.walking ? "" : "Up to ") + (q > 0 ? "T" + q : "not graded"));
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.85, Graphics.FONT_TINY, l.climbAfter(g.walking ? g.s : 0).toNumber() + " m up");
        if (g.walking) { drawRecording(dc); }
        drawDots(dc, PROFILE);
        drawn();
    }

    function hardest() {
        var q = 0;
        var v = gLine.grades;
        for (var i = 0; i < v.size(); i++) { if (v[i][1] > q) { q = v[i][1]; } }
        return q;
    }
}

/* ---------- help ---------- */
class HelpPage extends WatchUi.View {
    function initialize() { View.initialize(); }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var g = gGuide;
        blank(dc);
        if (gSignal != null && gSignal.on()) {
            if (gSignal.lit) { dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_WHITE); dc.clear(); }
            dc.setColor(gSignal.lit ? Graphics.COLOR_BLACK : RED, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.36, Graphics.FONT_MEDIUM, "Signal on");
            dc.setColor(gSignal.lit ? Graphics.COLOR_BLACK : Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.5, Graphics.FONT_XTINY, "6 times a minute,");
            drawFit(dc, h * 0.58, Graphics.FONT_XTINY, "then a minute of silence");
            drawFit(dc, h * 0.72, Graphics.FONT_XTINY, "START stops it");
            return;
        }
        var help = gTour.help;
        var y = h * 0.15;
        for (var i = 0; i < help.size() && i < 2; i++) {
            dc.setColor(i == 0 ? 0xFF5555 : Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            dc.drawText(w * 0.5, y, Graphics.FONT_SMALL, help[i][0], CENTER);
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, y + h * 0.082, Graphics.FONT_XTINY, help[i][1]);
            y += h * 0.175;
        }
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        var at = g.trial ? gHere : (g.lat == null ? null : [g.lat, g.lon]);       // in a trial walk still the real place
        if (at != null) {
            drawFit(dc, h * 0.52, Graphics.FONT_TINY, at[0].format("%.5f"));
            drawFit(dc, h * 0.6, Graphics.FONT_TINY, at[1].format("%.5f"));
        } else {
            drawFit(dc, h * 0.56, Graphics.FONT_TINY, "Waiting for GPS");
        }
        var r = g.roofs();
        dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
        if (r[0] != null) { drawFit(dc, h * 0.7, Graphics.FONT_XTINY, kmText(g.s - r[0][0]) + " back: " + r[0][2]); }
        if (r[1] != null) { drawFit(dc, h * 0.775, Graphics.FONT_XTINY, kmText(r[1][0] - g.s) + " on: " + r[1][2]); }
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.88, Graphics.FONT_XTINY, "START: signal");
        drawStart(dc, RED);
        drawDots(dc, HELP);
    }
}

/* ---------- buttons ---------- */
class PageDelegate extends WatchUi.BehaviorDelegate {
    var mKind;
    var mView;
    var mBrowse = false;

    function initialize(kind, view) {
        BehaviorDelegate.initialize();
        mKind = kind;
        mView = view;
    }

    function onNextPage() { if (mBrowse) { return false; } turnPage(mKind, 1); return true; }
    function onPreviousPage() { if (mBrowse) { return false; } turnPage(mKind, -1); return true; }

    // a drop of rain is not the START button: the button and the screen are told apart
    function onSelect() { return false; }
    function onTap(e) { return !mBrowse; }
    function onKey(e) {
        if (e.getKey() != WatchUi.KEY_ENTER || mBrowse) { return false; }
        if (mKind == HELP) {
            if (gSignal == null) { gSignal = new Signal(); }
            if (gSignal.on()) { gSignal.stop(); } else { gSignal.start(); }
            WatchUi.requestUpdate();
        } else if (gTrial != null) {
            gTrial.skip();
        } else if (!gGuide.walking) {
            setOut(true);
        } else if (gRec.running()) {
            gRec.pause();
            endMenu();
        } else if (gRec.session == null) {
            gRec.start();
            gGuide.alarm("Recording", false, null);
        } else {
            endMenu();
        }
        return true;
    }

    function onMenu() {
        if (mBrowse) { return false; }
        var menu = new WatchUi.Menu2({:title => gGuide.walking ? "Walk" : "Route"});
        if (!gGuide.walking) {
            menu.addItem(new WatchUi.MenuItem("Start", "With recording", :start, {}));
            menu.addItem(new WatchUi.MenuItem("Follow only", "Without recording", :follow, {}));
            menu.addItem(new WatchUi.MenuItem("Turn it round", gBack ? "Back to the usual way" : "Walk from the finish", :turn, {}));
        }
        if (gTrial != null) { menu.addItem(new WatchUi.MenuItem("End the trial", null, :endtrial, {})); }
        else if (mayTry()) { menu.addItem(new WatchUi.MenuItem("Trial walk", "See how it guides you", :trial, {})); }
        if (mKind == MAP || mKind == GARMIN && gGuide.walking) {
            menu.addItem(new WatchUi.MenuItem("Closer", null, :closer, {}));
            menu.addItem(new WatchUi.MenuItem("Further away", null, :further, {}));
        }
        if (mKind == MAP) { menu.addItem(new WatchUi.ToggleMenuItem("Turns with me", {:enabled => "Up is where I go", :disabled => "North is up"}, :north, !gNorth, {})); }
        if (mKind == GARMIN) { menu.addItem(new WatchUi.MenuItem("Move the map", "BACK returns", :browse, {})); }
        if (gTrial == null) { roundItem(menu); }
        if (gVoice.can()) { menu.addItem(voiceItem()); }
        if (gGuide.walking && gTrial == null) { menu.addItem(new WatchUi.MenuItem("End the walk", null, :end, {})); }
        WatchUi.pushView(menu, new PageMenuDelegate(self), WatchUi.SLIDE_UP);
        return true;
    }

    function browse(on) {
        mBrowse = on;
        mView.setMapMode(on ? WatchUi.MAP_MODE_BROWSE : WatchUi.MAP_MODE_PREVIEW);
        if (!on) { mView.frame(); }
        WatchUi.requestUpdate();
    }

    function onBack() {
        if (mBrowse) { browse(false); return true; }
        if (gSignal != null && gSignal.on()) { gSignal.stop(); WatchUi.requestUpdate(); return true; }
        if (gTrial != null) { gTrial.stop(); return true; }
        if (!gGuide.walking) { gGuide.over = true; return false; }
        endMenu();
        return true;
    }
}

// the way back to the start, once there is one worth the name
function roundItem(menu) {
    var g = gGuide;
    if (!g.walking || g.joined == null || g.s < 100) { return; }
    menu.addItem(new WatchUi.MenuItem(g.home ? "On to the finish" : "Back the same way", kmText(g.s) + "  " + hoursText(g.minutesBack()) + " h", :round, {}));
}

function endMenu() {
    var on = gRec != null && gRec.session != null;
    var menu = new WatchUi.Menu2({:title => on ? (gRec.running() ? "Recording" : "Paused") : "Walk"});
    if (on && !gRec.running()) { menu.addItem(new WatchUi.MenuItem("Resume", null, :resume, {})); }
    else { menu.addItem(new WatchUi.MenuItem("Go on", null, :none, {})); }
    roundItem(menu);
    if (on) {
        menu.addItem(new WatchUi.MenuItem("Save", "And end the walk", :save, {}));
        menu.addItem(new WatchUi.MenuItem("Discard", "End without saving", :drop, {}));
    } else {
        menu.addItem(new WatchUi.MenuItem("Record", "From here on", :resume, {}));
        menu.addItem(new WatchUi.MenuItem("End", null, :leave, {}));
    }
    WatchUi.pushView(menu, new EndDelegate(), WatchUi.SLIDE_UP);
}

function leave() {
    gGuide.over = true;         // the page may be drawn once more while it slides away
    WatchUi.popView(WatchUi.SLIDE_RIGHT);
}

class EndDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }

    function onSelect(item) {
        var id = item.getId();
        if (id == :drop) {
            WatchUi.switchToView(new WatchUi.Confirmation("Discard this walk?"), new DropDelegate(), WatchUi.SLIDE_UP);
            return;
        }
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        if (id == :resume) { gRec.start(); }
        else if (id == :round) { turnRound(); }
        else if (id == :save) { gRec.finish(true); leave(); }
        else if (id == :leave) { leave(); }
    }
}

class DropDelegate extends WatchUi.ConfirmationDelegate {
    function initialize() { ConfirmationDelegate.initialize(); }
    function onResponse(answer) {
        if (answer == WatchUi.CONFIRM_YES) { gRec.finish(false); gGuide.over = true; new Later(); }
        return true;
    }
}

// the question closes itself first, then the page behind it goes
class Later {
    var mTimer;
    function initialize() {
        mTimer = new Timer.Timer();
        mTimer.start(method(:go), 120, false);
    }
    function go() { leave(); }
}

class PageMenuDelegate extends WatchUi.Menu2InputDelegate {
    var mPage;

    function initialize(page) {
        Menu2InputDelegate.initialize();
        mPage = page;
    }

    function onSelect(item) {
        var id = item.getId();
        if (id == :voice) { gVoice.turn(item.isEnabled()); return; }
        if (id == :north) { gNorth = !item.isEnabled(); Application.Storage.setValue("north", gNorth); return; }
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        if (id == :closer) { zoom(0.55); }
        else if (id == :further) { zoom(1.8); }
        else if (id == :browse) { mPage.browse(true); }
        else if (id == :start) { setOut(true); }
        else if (id == :follow) { setOut(false); }
        else if (id == :trial) { new Trial().start(); }
        else if (id == :endtrial) { gTrial.stop(); }
        else if (id == :end) { endMenu(); }
        else if (id == :round) { turnRound(); }
        else if (id == :turn) {
            gBack = !gBack;
            gLine.reverse();
            var was = gGuide;
            gGuide = new Guide(gLine, 0);
            gGuide.height = was.height;
            remember(0);
            showPage(ROUTE, true);
        }
    }

    private function zoom(f) {
        gSpan = gSpan * f;
        if (gSpan < 120) { gSpan = 120.0; }
        if (gSpan > 6000) { gSpan = 6000.0; }
        if (mPage.mKind == GARMIN) { showPage(GARMIN, false); } else { WatchUi.requestUpdate(); }
    }
}
`},"source/Recorder.mc":{t:`// Records the walk as a hike, so that it appears in Garmin Connect like any other.
import Toybox.Activity;
import Toybox.ActivityRecording;
import Toybox.Attention;
import Toybox.Lang;

class Recorder {
    var session = null;

    function running() { return session != null && session.isRecording(); }

    function start() {
        if (session == null) {
            var n = gTour == null ? "Headland" : gTour.name;
            session = ActivityRecording.createSession({:name => n.length() > 15 ? n.substring(0, 15) : n, :sport => Activity.SPORT_HIKING, :subSport => Activity.SUB_SPORT_GENERIC});
        }
        if (!session.isRecording()) { session.start(); tone(true); }
    }

    function pause() {
        if (running()) { session.stop(); tone(false); }
    }

    function lap() {
        if (running()) { session.addLap(); }
    }

    function finish(keep) {
        if (session == null) { return; }
        if (session.isRecording()) { session.stop(); }
        if (keep) { session.save(); } else { session.discard(); }
        session = null;
    }

    private function tone(on) {
        if (Attention has :playTone) { Attention.playTone(on ? Attention.TONE_START : Attention.TONE_STOP); }
        if (Attention has :vibrate) { Attention.vibrate([new Attention.VibeProfile(75, 300)]); }
    }
}
`},"source/Route.mc":{t:`// The line of one day: read from the app's own data, kept as metres east and north of the start.
import Toybox.Application;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Position;
import Toybox.Timer;
import Toybox.WatchUi;

class Tour {
    var i;        // its number in this app, or the key of a route that came over the phone
    var name;
    var days;     // [[goal, metres, metres up, minutes, number of the line], ...]
    var help;     // [[number, who], ...]

    function initialize(index) {
        i = index;
        if (index instanceof Lang.String) {
            var f = unpack(Application.Storage.getValue(index));
            var h = fives(f[5]);
            name = f[1];
            days = [[f[2], h[0], h[1], h[2], index]];
            help = [];
            for (var k = 3; k < 5; k++) { if (f[k].find("*") != null) { help.add(cut(f[k], "*")); } }
            return;
        }
        var j = WatchUi.loadResource(tourId(index));
        name = j["n"];
        days = j["d"];
        help = j["e"];
    }
}

class Line {
    var n = 0;
    var x;            // metres east of the first point
    var y;            // metres north
    var z;            // height in metres
    var s;            // metres from the start
    var m;            // planned minutes from the start, times ten
    var lat0;
    var lon0;
    var kx;           // metres per degree of longitude here
    var places;       // [[metres, kind, name, height], ...]
    var grades;       // [[from metre, grade], ...]
    var turns;        // [[metres, angle in degrees, right is positive], ...]
    var peaks = [];   // summits in sight: [[name, metres east, metres north, height, one bit for each twelfth of the day], ...]
    var lo = 9000;
    var hi = -500;

    private var mBacks = null;
    private var mBox = null;
    private var mRings = null;
    private var mRough = null;      // [metres, x, y]: the line with fewer points
    private var mSpots = null;      // [[x, y, place], ...]

    const KY = 111195.0;

    function initialize(count, first, w, g, v) {
        n = 0;
        x = new [count];
        y = new [count];
        z = new [count];
        s = new [count];
        m = new [count];
        lat0 = first[0] / 100000.0d;
        lon0 = first[1] / 100000.0d;
        kx = KY * Math.cos(Math.toRadians(lat0));
        places = w;
        grades = g;
        turns = v == null ? [] : v;
    }

    // latitude and longitude in 1/100000 degree, height in metres, time in tenths of a minute
    function add(la, lo_, h, t) {
        x[n] = ((lo_ / 100000.0d - lon0) * kx).toFloat();
        y[n] = ((la / 100000.0d - lat0) * KY).toFloat();
        z[n] = h;
        m[n] = t;
        if (n == 0) {
            s[n] = 0.0;
        } else {
            var dx = x[n] - x[n - 1];
            var dy = y[n] - y[n - 1];
            s[n] = s[n - 1] + Math.sqrt(dx * dx + dy * dy);
        }
        if (h < lo) { lo = h; }
        if (h > hi) { hi = h; }
        n++;
    }

    // the simplified line is a little shorter than the real one
    function stretch(metres) {
        var f = metres / s[n - 1];
        for (var i = 0; i < n; i++) { s[i] = s[i] * f; }
    }

    // a line that came without times: the rule of thumb for heights, brought to the planned minutes of the day
    function plan(minutes) {
        m[0] = 0.0;
        for (var i = 1; i < n; i++) { m[i] = m[i - 1] + piece(s[i] - s[i - 1], z[i] - z[i - 1]); }
        var f = m[n - 1] > 0 ? minutes * 10.0 / m[n - 1] : 1.0;
        for (var i = 1; i < n; i++) { m[i] = m[i] * f; }
    }

    // minutes from every point back to the start of the day, times ten: uphill has become downhill
    function backs() {
        if (mBacks != null) { return mBacks; }
        var r = new [n];
        var a = 0.0;
        r[0] = 0.0;
        for (var i = 1; i < n; i++) {
            var d = s[i] - s[i - 1];
            var h = z[i] - z[i - 1];
            a += piece(d, h);
            r[i] = r[i - 1] + piece(d, -h);
        }
        var f = a > 0 ? m[n - 1] / a : 1.0;
        for (var i = 1; i < n; i++) { r[i] = r[i] * f; }
        mBacks = r;
        return r;
    }

    // where every sixteen steps of the line are, so that a page can leave out what it does not show: [[middle to the east, middle to the north, radius], ...]
    function rings() {
        if (mRings != null) { return mRings; }
        mRings = [];
        for (var i = 0; i < n - 1; i += 16) {
            var a = x[i];
            var b = y[i];
            var c = a;
            var d = b;
            for (var j = i + 1; j <= i + 16 && j < n; j++) {
                if (x[j] < a) { a = x[j]; } else if (x[j] > c) { c = x[j]; }
                if (y[j] < b) { b = y[j]; } else if (y[j] > d) { d = y[j]; }
            }
            c = (c - a) / 2;
            d = (d - b) / 2;
            mRings.add([a + c, b + d, Math.sqrt(c * c + d * d)]);
        }
        return mRings;
    }

    // the line for a small picture: points at least this many metres apart, [x, y]
    function rough(gap) {
        if (mRough != null && mRough[0] == gap) { return mRough; }
        var a = [x[0]];
        var b = [y[0]];
        var px = x[0];
        var py = y[0];
        var q = gap * gap;
        for (var i = 1; i < n; i++) {
            var dx = x[i] - px;
            var dy = y[i] - py;
            if (dx * dx + dy * dy < q && i < n - 1) { continue; }
            px = x[i];
            py = y[i];
            a.add(px);
            b.add(py);
        }
        mRough = [gap, a, b];
        return mRough;
    }

    // the huts, summits and other places with where they are
    function spots() {
        if (mSpots != null) { return mSpots; }
        mSpots = [];
        for (var i = 0; i < places.size(); i++) {
            var j = indexAt(places[i][0]);
            mSpots.add([x[j], y[j], places[i]]);
        }
        return mSpots;
    }

    // the same way walked from the other end
    function reverse() {
        mBacks = null;
        mRings = null;
        mRough = null;
        mSpots = null;
        var L = s[n - 1];
        var was = m[n - 1].toFloat();
        for (var i = 0; i < n / 2; i++) {
            var j = n - 1 - i;
            var t = x[i]; x[i] = x[j]; x[j] = t;
            t = y[i]; y[i] = y[j]; y[j] = t;
            t = z[i]; z[i] = z[j]; z[j] = t;
            t = s[i]; s[i] = s[j]; s[j] = t;
        }
        // times: what the rule of thumb says for both directions sets the new plan
        var a = 0.0;
        var b = 0.0;
        m[0] = 0.0;
        s[0] = 0.0;
        for (var i = 1; i < n; i++) {
            s[i] = L - s[i];
            var d = s[i] - s[i - 1];
            var h = z[i] - z[i - 1];
            b += piece(d, h);
            a += piece(d, -h);
            m[i] = b;
        }
        var f = a > 0 ? was / a : 1.0;
        for (var i = 1; i < n; i++) { m[i] = m[i] * f; }
        var w = [];
        for (var i = places.size() - 1; i >= 0; i--) { var p = places[i]; w.add([L - p[0], p[1], p[2], p[3]]); }
        places = w;
        w = [];
        for (var i = grades.size() - 1; i >= 0; i--) { w.add([i + 1 < grades.size() ? L - grades[i + 1][0] : 0, grades[i][1]]); }
        grades = w;
        w = [];
        for (var i = turns.size() - 1; i >= 0; i--) { w.add([L - turns[i][0], -turns[i][1]]); }
        turns = w;
        for (var i = 0; i < peaks.size(); i++) {
            var seen = peaks[i][4];
            var bits = 0;
            for (var k = 0; k < 12; k++) { bits = (bits << 1) | ((seen >> k) & 1); }
            peaks[i][4] = bits;
        }
    }
    private function piece(d, h) {
        var a = d / 4200.0;
        var b = h > 0 ? h / 330.0 : -h / 520.0;
        return a > b ? a + b / 2 : b + a / 2;
    }

    function length() { return s[n - 1]; }
    function minutes() { return m[n - 1] / 10.0; }

    function location(i) { return place(x[i], y[i]); }
    function place(px, py) {
        return new Position.Location({:latitude => lat0 + py / KY, :longitude => lon0 + px / kx, :format => :degrees});
    }
    function east(lon) { return ((lon - lon0) * kx).toFloat(); }
    function north(lat) { return ((lat - lat0) * KY).toFloat(); }

    // west, south, east and north end in metres
    function box() {
        if (mBox != null) { return mBox; }
        var a = x[0];
        var b = y[0];
        var c = a;
        var d = b;
        for (var i = 1; i < n; i++) {
            if (x[i] < a) { a = x[i]; } else if (x[i] > c) { c = x[i]; }
            if (y[i] < b) { b = y[i]; } else if (y[i] > d) { d = y[i]; }
        }
        mBox = [a, b, c, d];
        return mBox;
    }

    // last point at or before this distance
    function indexAt(d) {
        var a = 0;
        var b = n - 1;
        while (b - a > 1) {
            var c = (a + b) / 2;
            if (s[c] <= d) { a = c; } else { b = c; }
        }
        return a;
    }
    function between(arr, d) {
        var i = indexAt(d);
        if (i >= n - 1) { return arr[n - 1].toFloat(); }
        var w = s[i + 1] - s[i];
        var f = w > 0 ? (d - s[i]) / w : 0;
        if (f < 0) { f = 0; }
        if (f > 1) { f = 1; }
        return (arr[i] + (arr[i + 1] - arr[i]) * f).toFloat();
    }

    // metres still to climb after this distance; waves below 5 m do not count
    function climbAfter(d) {
        var up = 0;
        var ref = between(z, d);
        for (var i = indexAt(d) + 1; i < n; i++) {
            if (z[i] > ref + 5) { up += z[i] - ref; ref = z[i]; } else if (z[i] < ref - 5) { ref = z[i]; }
        }
        return up;
    }

    function gradeAt(d) {
        var g = 0;
        for (var i = 0; i < grades.size(); i++) {
            if (grades[i][0] > d) { break; }
            g = grades[i][1];
        }
        return g;
    }
}

// Numbers in a text: five bits a letter, the sixth says that the number goes on. They are read some hundred at a time, so that the watch stays awake
class Numbers {
    private var mTexts;
    private var mPart = 0;
    private var mText = null;   // the letters of the part that is being read
    private var mPos = 0;
    private var mV = 0;         // a number that goes on in the next part
    private var mShift = 0;

    function initialize(texts) { mTexts = texts; }

    // the next ones, fewer at the end, null after it
    function read(n) {
        var out = new [n];
        var k = 0;
        var t = letters();
        var v = mV;
        var h = mShift;
        while (k < n) {
            if (mText == null) {
                if (mPart >= mTexts.size()) { break; }
                mText = mTexts[mPart].toUtf8Array();
                mPart++;
                mPos = 0;
            }
            var c = mText;
            var p = mPos;
            var end = c.size();
            while (p < end && k < n) {
                var q = t[c[p]];
                p++;
                if (h == 0 && q < 99) { out[k] = q; k++; continue; }        // most numbers have one letter
                if (q > 99) { v += (q - 100) << h; h += 5; continue; }
                v += (q < 0 ? -2 * q - 1 : 2 * q) << h;
                out[k] = (v & 1) == 1 ? -((v + 1) >> 1) : v >> 1;
                k++;
                v = 0;
                h = 0;
            }
            mPos = p;
            if (p >= end) { mText = null; }
        }
        mV = v;
        mShift = h;
        return k == n ? out : (k == 0 ? null : out.slice(0, k));
    }
}

// what a letter says: -16 to 15 when the number ends with it, 100 and more when it goes on
var gLetters = null;
function letters() {
    if (gLetters == null) {
        var t = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".toUtf8Array();
        gLetters = new [128];
        for (var i = 0; i < 64; i++) { gLetters[t[i]] = i > 31 ? i + 68 : ((i & 1) == 1 ? -((i + 1) / 2) : i / 2); }
    }
    return gLetters;
}

// Reads the line of a day and the map of the whole day, then shows the first page. The map for the walk follows while that page is on the screen
class Loader {
    var mDay;
    var mAt;
    var mBar;
    var mTimer;
    var mData;
    var mLine;
    var mNumbers = null;
    var mFields = 4;    // numbers for each point: degrees north and east, height, time. A route that came over the phone has no times
    var mUnit = 1;      // 1/100000 degree per step
    var mRise = 1;      // metres per step of the height
    var mSum;
    var mCount;
    var mChart = null;  // the map around it, read after the line

    function initialize(day, at, bar) {
        mDay = day;
        mAt = at;
        mBar = bar;
        mSum = [0, 0, 0, 0];
    }

    function start() {
        var k = gTour.days[mDay][4];
        if (k instanceof Lang.String) {
            mData = dayOf(unpack(Application.Storage.getValue(k)));
            mFields = 3;
            mUnit = mData["u"];
            mRise = mData["k"];
        } else {
            mData = WatchUi.loadResource(dayId(k));
        }
        mCount = mData["c"];
        mTimer = new Timer.Timer();
        mTimer.start(method(:step), 50, true);
    }

    function step() {
        if (mChart != null) {
            if (mChart.read(720)) { done(); }
            return;
        }
        if (mNumbers == null) { mNumbers = new Numbers(mData["p"]); }
        var a = mNumbers.read(480);         // whole points only: 480 can be divided by three and by four
        if (a == null) { land(); return; }
        var f = mFields;
        var la = mSum[0];
        var lo = mSum[1];
        var h = mSum[2];
        var t = mSum[3];
        for (var i = 0; i + f <= a.size(); i += f) {
            la += a[i];
            lo += a[i + 1];
            h += a[i + 2];
            if (f == 4) { t += a[i + 3]; }
            if (mLine == null) { mLine = new Line(mCount, [la * mUnit, lo * mUnit], mData["w"], mData["g"], mData["v"]); }
            mLine.add(la * mUnit, lo * mUnit, h * mRise, t);
        }
        mSum = [la, lo, h, t];
        mBar.setProgress(mLine.n * 85.0 / mCount);
    }

    // the line is there, now the map around it. A route that came over the phone has none
    private function land() {
        var map = mData["map"];
        if (map == null) { done(); return; }
        mChart = new Chart(map);
        mBar.setProgress(90.0);
    }

    function done() {
        mTimer.stop();
        mLine.stretch(mData["l"].toFloat());
        if (mFields == 3) { mLine.plan(mData["m"]); }
        var p = mData["h"];
        if (p != null) {
            for (var i = 0; i < p.size(); i++) { mLine.peaks.add([p[i][0], p[i][1] * 10.0, p[i][2] * 10.0, p[i][3], p[i][4]]); }
        }
        if (gBack) { mLine.reverse(); }
        gLine = mLine;
        gChart = mChart;
        if (mChart != null) { mChart.rest(); }
        gGuide = new Guide(mLine, mAt);
        gGuide.home = gHome;
        if (gRec == null) { gRec = new Recorder(); }
        remember(mAt);
        gLoader = null;
        showPage(ROUTE, true);
    }
}

// for "Go on" in the first menu
function remember(at) {
    var t = gTour.name;
    if (gTour.days.size() > 1) { t = "Day " + (gDay + 1) + ", " + t; }
    Application.Storage.setValue("last", [gTour.i, gDay, at.toNumber(), t, DATA, gBack, gGuide.home]);
}

// back the same way from here, or on again: the line turns round, the recording and our own pace stay
function turnRound() {
    var was = gGuide;
    var at = gLine.length() - was.s;
    gBack = !gBack;
    gLine.reverse();
    gGuide = new Guide(gLine, at);
    gGuide.carry(was);
    if (gRec.session != null) { gRec.start(); }
    remember(at);
    showPage(MAP, true);
    gGuide.alarm(gGuide.home ? "Back the same way" : "On to the finish", false, gGuide.home ? :same : :onward);
}
`},"source/Signal.mc":{t:`// The alpine distress signal: six flashes, beeps and buzzes in one minute, a minute of silence, and again.
import Toybox.Attention;
import Toybox.Lang;
import Toybox.Timer;
import Toybox.WatchUi;

class Signal {
    var lit = false;
    private var mTimer = null;
    private var mTick = 0;

    function on() { return mTimer != null; }

    function start() {
        if (mTimer != null) { return; }
        mTick = 0;
        mTimer = new Timer.Timer();
        mTimer.start(method(:tick), 1000, true);
        tick();
    }

    function stop() {
        if (mTimer != null) { mTimer.stop(); mTimer = null; }
        light(false);
    }

    function tick() {
        var t = mTick % 120;
        if (t < 60 && t % 10 == 0) {
            light(true);
            if (Attention has :playTone) { Attention.playTone(Attention.TONE_LOUD_BEEP); }
            if (Attention has :vibrate) { Attention.vibrate([new Attention.VibeProfile(100, 900)]); }
        } else if (lit && t % 10 >= 2) {
            light(false);
        }
        mTick++;
        WatchUi.requestUpdate();
    }

    // the lamp of the watch where there is one; the help page turns white as well
    private function light(v) {
        lit = v;
        try {
            if (Attention has :setFlashlightMode) {
                if (v) { Attention.setFlashlightMode(Attention.FLASHLIGHT_MODE_ON, {:color => Attention.FLASHLIGHT_COLOR_WHITE, :brightness => Attention.FLASHLIGHT_BRIGHTNESS_HIGH}); }
                else { Attention.setFlashlightMode(Attention.FLASHLIGHT_MODE_OFF, null); }
            }
            if (v && (Attention has :backlight)) { Attention.backlight(true); }
        } catch (e) { lit = v; }
    }
}
`},"source/Sky.mc":{t:`// The satellites. Now and then a watch switches them on for an app and no place ever comes, until they are switched off and on again.
// So that is what happens here after two minutes without a place, then less and less often: indoors it would not help anyway.
import Toybox.Lang;
import Toybox.Position;
import Toybox.System;

class Sky {
    private var mBack;              // the method that gets the places
    private var mSince = 0;         // the last place, or when they were switched on
    private var mOff = null;        // when they were switched off, to be switched on again
    private var mTry = 0;

    const WAIT = 120000;            // milliseconds without a place, twice as long after every try
    const BREAK = 2000;             // off and on at once upsets some watches

    function initialize(back) { mBack = back; }

    function on() {
        mOff = null;
        mSince = System.getTimer();
        var c = mTry % 2 == 0 ? best() : null;      // every second try leaves the choice to the watch
        try {
            Position.enableLocationEvents(c == null ? Position.LOCATION_CONTINUOUS : {:acquisitionType => Position.LOCATION_CONTINUOUS, :configuration => c}, mBack);
        } catch (e) {
            Position.enableLocationEvents(Position.LOCATION_CONTINUOUS, mBack);
        }
    }

    function off() { Position.enableLocationEvents(Position.LOCATION_DISABLE, mBack); }

    // all satellites the watch can use, picked by the watch itself where it knows how to
    private function best() {
        if (!(Position has :hasConfigurationSupport)) { return null; }
        if ((Position has :CONFIGURATION_SAT_IQ) && Position.hasConfigurationSupport(Position.CONFIGURATION_SAT_IQ)) { return Position.CONFIGURATION_SAT_IQ; }
        if ((Position has :CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1_L5) && Position.hasConfigurationSupport(Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1_L5)) { return Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1_L5; }
        if ((Position has :CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1) && Position.hasConfigurationSupport(Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1)) { return Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1; }
        return null;
    }

    // a place has come
    function seen() {
        mSince = System.getTimer();
        mTry = 0;
    }

    // asked every few seconds by whoever waits for a place
    function tend() {
        var now = System.getTimer();
        if (mOff != null) {
            if (now - mOff >= BREAK) { on(); }
            return;
        }
        if (now - mSince < WAIT * (1 << (mTry > 4 ? 4 : mTry))) { return; }
        mTry++;
        mOff = now;
        off();
    }

    // nobody will ask any more: do not leave them off
    function wake() {
        if (mOff != null) { on(); }
    }
}
`},"source/Summits.mc":{t:`// Which mountain is that? Hold the watch flat and point its top at a summit: name, height and distance.
// Which summits can be seen from which part of the day was worked out in advance on the relief.
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Sensor;
import Toybox.Timer;
import Toybox.WatchUi;

class SummitPage extends WatchUi.View {
    private var mTimer = null;
    private var mE = 0.0;           // where the top of the watch points, calmed: part to the east and part to the north
    private var mN = 1.0;
    private var mOn = false;        // the compass answers
    private var mSeenE = 9.0;       // the direction in the last picture
    private var mSeenN = 9.0;
    private var mStill = 0;         // how often nothing has changed since

    function initialize() { View.initialize(); }

    function onShow() {
        look();
        mTimer = new Timer.Timer();
        mTimer.start(method(:tick), 200, true);
    }

    function onHide() {
        if (mTimer != null) { mTimer.stop(); mTimer = null; }
    }

    function tick() {
        look();
        // still the same direction to a degree: three seconds will do
        mStill++;
        var d = mE * mSeenN - mN * mSeenE;
        if (d < 0.017 && d > -0.017 && mE * mSeenE + mN * mSeenN > 0 && mStill < 15) { return; }
        WatchUi.requestUpdate();
    }

    private function look() {
        var i = Sensor.getInfo();
        var a = i == null ? null : i.heading;       // from true north, in radians
        if (a == null) { mOn = false; return; }
        var k = mOn ? 0.35 : 1.0;
        mE += (Math.sin(a) - mE) * k;
        mN += (Math.cos(a) - mN) * k;
        mOn = true;
    }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        var r = (w < h ? w : h) / 2.0;
        var cx = w / 2.0;
        var cy = h / 2.0;
        var g = gGuide;
        var l = gLine;
        blank(dc);
        // far from the tour, at home for example, it shows what can be seen from the start
        var here = g.px != null && g.off != null && g.off < 3000;
        var x = here ? g.px : l.x[0];
        var y = here ? g.py : l.y[0];
        var part = here ? (g.s * 12 / l.length()).toNumber() : 0;
        if (part > 11) { part = 11; }
        if (part < 0) { part = 0; }
        var head = mOn ? Math.atan2(mE, mN) : 0.0;
        mSeenE = mE;
        mSeenN = mN;
        mStill = 0;

        // the rose turns with the watch
        for (var i = 0; i < 24; i++) {
            var a = i * Math.PI / 12 - head;
            var s = Math.sin(a);
            var c = Math.cos(a);
            if (i % 6 == 0) {
                dc.setColor(i == 0 ? 0xFF5555 : Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
                dc.drawText(cx + s * r * 0.9, cy - c * r * 0.9, Graphics.FONT_XTINY, ["N", "E", "S", "W"][i / 6], CENTER);
            } else {
                dc.setColor(DARK, Graphics.COLOR_TRANSPARENT);
                dc.setPenWidth(i % 2 == 0 ? 3 : 2);
                dc.drawLine(cx + s * r * 0.87, cy - c * r * 0.87, cx + s * r * 0.94, cy - c * r * 0.94);
            }
        }
        dc.setPenWidth(1);

        var best = null;
        var turn = 9.0;
        var size = 9.0;
        for (var i = 0; i < l.peaks.size(); i++) {
            var p = l.peaks[i];
            if (((p[4] >> part) & 1) == 0) { continue; }
            var a = near(Math.atan2(p[1] - x, p[2] - y) - head);
            var d = a < 0 ? -a : a;
            if (d < size) { size = d; best = p; turn = a; }
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            peak(dc, cx, cy, r, a, 0.05);
        }
        if (best == null) {
            dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.46, Graphics.FONT_TINY, "No summits");
            drawFit(dc, h * 0.55, Graphics.FONT_TINY, "in sight here");
            return;
        }
        dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
        peak(dc, cx, cy, r, turn, 0.085);

        // the name in one or two lines, then height and distance
        var names = halves(dc, best[0], r * 1.12);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        var top = h * (names.size() == 1 ? 0.45 : 0.405);
        for (var i = 0; i < names.size(); i++) { within(dc, top + i * h * 0.088, Graphics.FONT_TINY, names[i], r * 1.16); }
        var dx = best[1] - x;
        var dy = best[2] - y;
        dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
        within(dc, h * 0.575, Graphics.FONT_XTINY, (best[3] > 0 ? best[3] + " m   " : "") + kmText(Math.sqrt(dx * dx + dy * dy)), r * 1.1);
        // where to turn, or why nothing turns
        dc.setColor(mOn ? YELLOW : 0xFFAA00, Graphics.COLOR_TRANSPARENT);
        var deg = Math.toDegrees(size).toNumber();
        within(dc, h * 0.66, Graphics.FONT_XTINY, !mOn ? "No compass yet" : (deg < 8 ? "straight ahead" : deg + (turn < 0 ? "\xB0 left" : "\xB0 right")), r * 0.98);
        if (!here) {
            dc.setColor(GREY, Graphics.COLOR_TRANSPARENT);
            within(dc, h * 0.325, Graphics.FONT_XTINY, "From the start", r * 0.98);
        }
    }

    // an angle between half a turn to the left and half a turn to the right
    private function near(a) {
        while (a > Math.PI) { a -= 2 * Math.PI; }
        while (a < -Math.PI) { a += 2 * Math.PI; }
        return a;
    }

    // a small mountain on the ring, its top to the outside
    private function peak(dc, cx, cy, r, a, k) {
        var s = Math.sin(a);
        var c = Math.cos(a);
        var o = r * (0.755 + k);
        var i = r * (0.755 - k);
        var b = r * k * 1.15;
        dc.fillPolygon([[cx + s * o, cy - c * o], [cx + s * i + c * b, cy - c * i + s * b], [cx + s * i - c * b, cy - c * i - s * b]]);
    }

    // a long name is cut at the space nearest to its middle
    private function halves(dc, t, max) {
        if (dc.getTextWidthInPixels(t, Graphics.FONT_TINY) <= max) { return [t]; }
        var n = t.length();
        var c = t.toCharArray();
        var at = -1;
        for (var i = 1; i < n - 1; i++) {
            if (c[i] == ' ' || c[i] == '-') {
                var a = i * 2 - n;
                var b = at * 2 - n;
                if (at < 0 || (a < 0 ? -a : a) < (b < 0 ? -b : b)) { at = i; }
            }
        }
        if (at < 0) { return [t]; }
        return [t.substring(0, c[at] == '-' ? at + 1 : at), t.substring(at + 1, n)];
    }

    // like drawFit, for the room inside the ring
    private function within(dc, y, font, t, max) {
        if (dc.getTextWidthInPixels(t, font) > max) {
            var f = narrow(dc, font, t, max);
            if (f != null) { font = f; }
        }
        if (dc.getTextWidthInPixels(t, font) > max) {
            while (t.length() > 3 && dc.getTextWidthInPixels(t + "..", font) > max) { t = t.substring(0, t.length() - 1); }
            t = t + "..";
        }
        dc.drawText(dc.getWidth() / 2, y, font, t, CENTER);
    }
}
`},"source/Trace.mc":{t:`// Where on the line. Satellites are some metres off, drift for minutes and sometimes jump. Many tours use the same path
// twice, and start and finish lie side by side. So the place is calmed first, and every near place on the line stays in
// the race: the one that fits the walk so far leads. The phone follows the same rules.
import Toybox.Lang;
import Toybox.Math;

class Trace {
    var s;                          // metres along the line
    var off = null;                 // metres beside it, null before the first search is done
    var px = null;                  // our calm place in metres, as in Line
    var py = null;

    private var mLine;
    private var mAt;                // metres already walked, 0 for a new walk
    private var mRace = [];         // [[metres along, metres beside, piece, cost], ...]
    private var mSeg = 0;           // the piece we are on
    private var mAny = 0.0;         // metres to the nearest part of the line
    private var mHome = true;       // the walk has not begun yet
    private var mSure = 9;          // decisions since the last gap
    private var mT = null;          // time of the last place
    private var mOdd = 0.0;         // seconds since the place has jumped
    private var mAge = 0.0;         // seconds of calm
    private var mSharp = 999.0;     // the best accuracy so far
    private var mMx = 0.0;          // place and time of the last decision
    private var mMy = 0.0;
    private var mMt = 0;
    private var mLeast = 1.0e9;     // the nearest part of the line in this search
    private var mScan = null;       // a search on its way: [piece, falling, lowest, highest, metres along, its piece, found, x, y, accuracy, time]

    const NEAR = 60;                // metres around us in which the line is a candidate
    const WAVE = 12;                // metres the line must go away between two candidates
    const JUMP = 9;                 // cost of a jump along the line
    const STEP = 10;                // metres between two decisions
    const HOME = 80;                // metres around the start where a walk begins
    const SLICE = 230;              // pieces of the line in one go: a watch must not think for long

    function initialize(line, at) {
        mLine = line;
        mAt = at;
        s = at.toFloat();
        mSeg = line.indexAt(s);
    }

    // x, y, acc: metres; now: ms; v: metres a second or null; dir: radians from north or null
    function add(x, y, acc, now, v, dir) {
        if (mT != null && now - mT > 30000) { mSure = 0; mScan = null; }
        calm(x, y, acc, now, v, dir);
        if (!mHome) { follow(); }
        if (mScan == null) {
            var dx = px - mMx;
            var dy = py - mMy;
            var m = Math.sqrt(dx * dx + dy * dy);
            if (mHome || m >= STEP || off > 25 && now - mMt > 3000 && m > 4) {
                mScan = [0, true, 1.0e9, 0.0, 0.0, 0, [], px, py, acc, now];
                mLeast = 1.0e9;
            }
        }
        if (mScan != null) { look(); }
    }

    private function fresh(x, y) {
        px = x;
        py = y;
        mOdd = 0.0;
        mAge = 0.0;
    }

    private function calm(x, y, acc, now, v, dir) {
        var dt = mT == null ? 0.0 : (now - mT) / 1000.0;
        var sharper = acc < mSharp / 2;
        mT = now;
        if (acc < mSharp) { mSharp = acc; }
        var d = px == null ? 0.0 : Math.sqrt((x - px) * (x - px) + (y - py) * (y - py));
        if (px == null || dt > 30 || dt <= 0 || v != null && v > 3 || sharper || d > 200 + 2 * acc) { fresh(x, y); return; }
        mAge += dt;
        var slow = acc * 1.2;
        if (slow < 6) { slow = 6.0; }
        if (slow > 40) { slow = 40.0; }
        if (v != null && v < 0.25) {
            slow = 60.0;
        } else if (v != null && dir != null) {
            px += v * dt * Math.sin(dir);
            py += v * dt * Math.cos(dir);
            d = Math.sqrt((x - px) * (x - px) + (y - py) * (y - py));
        }
        // a jump is an echo from a wall, unless it stays
        if (mAge > 40 && d > 15 + 1.5 * acc) {
            mOdd += dt;
            if (mOdd > 40) { fresh(x, y); return; }
            slow = slow * 4;
        } else {
            mOdd = 0.0;
        }
        var k = dt / (slow + dt);
        px += (x - px) * k;
        py += (y - py) * k;
    }

    // between two decisions: on along the line
    private function follow() {
        var X = mLine.x;
        var Y = mLine.y;
        var S = mLine.s;
        var a = mSeg;
        var b = mSeg;
        var was = s;
        while (a > 0 && S[a] > was - 60) { a--; }
        while (b < mLine.n - 2 && S[b + 1] < was + 90) { b++; }
        var best = 1.0e9;
        for (var i = a; i <= b; i++) {
            var ax = X[i];
            var ay = Y[i];
            var dx = X[i + 1] - ax;
            var dy = Y[i + 1] - ay;
            var l2 = dx * dx + dy * dy;
            var t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0.0;
            if (t < 0) { t = 0.0; } else if (t > 1) { t = 1.0; }
            var ex = px - ax - dx * t;
            var ey = py - ay - dy * t;
            var d = Math.sqrt(ex * ex + ey * ey);
            var at = S[i] + (S[i + 1] - S[i]) * t;
            var c = d + (at < was ? was - at : at - was) * 0.1;
            if (c < best) {
                best = c;
                s = at;
                off = d;
                mSeg = i;
            }
        }
        if (off < 25) { mAny = off; }
        if (mAny < off) { off = mAny; }
    }

    // goes on with the search: every place of the line that is nearer than what lies before and after it
    private function look() {
        var X = mLine.x;
        var Y = mLine.y;
        var S = mLine.s;
        var q = mScan;
        var i = q[0];
        var fall = q[1];
        var lo = q[2];
        var hi = q[3];
        var at = q[4];
        var seg = q[5];
        var x = q[7];
        var y = q[8];
        var last = mLine.n - 1;
        var end = i + SLICE;
        if (end > last) { end = last; }
        var bx = X[i];
        var by = Y[i];
        while (i < end) {
            var ax = bx;
            var ay = by;
            bx = X[i + 1];
            by = Y[i + 1];
            var dx = bx - ax;
            var dy = by - ay;
            var l2 = dx * dx + dy * dy;
            var t = l2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0.0;
            if (t < 0) { t = 0.0; } else if (t > 1) { t = 1.0; }
            var ex = x - ax - dx * t;
            var ey = y - ay - dy * t;
            // first the nearest place of the piece, then its end
            for (var k = 0; k < 2; k++) {
                if (k == 1) { ex = x - bx; ey = y - by; t = 1.0; }
                var d = Math.sqrt(ex * ex + ey * ey);
                if (fall) {
                    if (d < lo) {
                        lo = d;
                        at = S[i] + (S[i + 1] - S[i]) * t;
                        seg = i;
                    } else if (d > lo + WAVE) {
                        found(q, at, lo, seg);
                        fall = false;
                        hi = d;
                    }
                } else if (d > hi) {
                    hi = d;
                } else if (d < hi - WAVE) {
                    fall = true;
                    lo = d;
                    at = S[i] + (S[i + 1] - S[i]) * t;
                    seg = i;
                }
            }
            i++;
        }
        if (end < last) {
            mScan = [i, fall, lo, hi, at, seg, q[6], x, y, q[9], q[10]];
            return;
        }
        if (fall) { found(q, at, lo, seg); }
        mScan = null;
        if (mHome) { begin(q); } else { decide(q); }
    }

    // at most twelve candidates; before the walk has begun the start comes first, afterwards only what is near counts
    private function found(q, at, d, seg) {
        var c = 0.0;
        if (d < mLeast) { mLeast = d; }
        if (mHome) {
            c = (at < mAt ? mAt - at : at - mAt) / 60.0;
            if (c > 12) { c = 12.0; }
            var e = here(q) ? d * d / 900.0 : d * d / 450.0;
            var most = here(q) ? 6 : 20;
            c += e > most ? most : e;
        } else if (d > NEAR + (q[9] > 15 ? q[9] : 0)) {
            return;
        }
        var L = q[6];
        if (L.size() < 12) { L.add([at, d, seg, c]); return; }
        var w = 0;
        for (var i = 1; i < 12; i++) { if (L[i][3] + L[i][1] * 0.01 > L[w][3] + L[w][1] * 0.01) { w = i; } }
        if (c + d * 0.01 < L[w][3] + L[w][1] * 0.01) { L[w] = [at, d, seg, c]; }
    }

    // whoever stands at the start wants to begin, even when the last metres of the tour are nearer
    private function here(q) {
        if (mAt > 0) { return false; }
        var dx = q[7] - mLine.x[0];
        var dy = q[8] - mLine.y[0];
        return dx * dx + dy * dy < HOME * HOME;
    }

    private function begin(q) {
        var L = q[6];
        mAny = mLeast;
        settle(L);
        mHome = here(q) || mAny > 40;
        mark(q);
        lead(true);
    }

    private function mark(q) {
        mMx = q[7];
        mMy = q[8];
        mMt = q[10];
    }

    // the best costs nothing, and who is far behind leaves the race
    private function settle(L) {
        var min = 1.0e9;
        for (var i = 0; i < L.size(); i++) { if (L[i][3] < min) { min = L[i][3]; } }
        mRace = [];
        for (var i = 0; i < L.size(); i++) {
            L[i][3] -= min;
            if (L[i][3] < JUMP + 1) { mRace.add(L[i]); }
        }
    }

    private function decide(q) {
        var L = q[6];
        mAny = mLeast;
        if (L.size() == 0) { return; }      // nowhere near the line: remember where that began
        var acc = q[9];
        var ux = q[7] - mMx;
        var uy = q[8] - mMy;
        var m = Math.sqrt(ux * ux + uy * uy);
        var dt = (q[10] - mMt) / 1000.0;
        if (m > 0) { ux = ux / m; uy = uy / m; }
        // so far we can have come along the line
        var lo = m * 0.5 < m - 12 ? m * 0.5 : m - 12;
        var hi = m * 1.8;
        if (dt > 30 && dt * 1.6 > hi) { hi = dt * 1.6; }
        hi += 15;
        var two = 2 * (acc > 10 ? acc * acc : 100.0);
        for (var i = 0; i < L.size(); i++) {
            var c = L[i];
            var b = 1.0e9;
            for (var j = 0; j < mRace.size(); j++) {
                var d = c[0] - mRace[j][0];
                var w = d < lo ? (lo - d) / 35.0 : (d > hi ? (d - hi) / 60.0 : 0.0);
                if (w > JUMP) { w = JUMP; }
                w += mRace[j][3];
                if (w < b) { b = w; }
            }
            var e = c[1] * c[1] / two;
            if (e > 4.5) { e = 4.5; }
            var fit = along(c[0], c[2], ux, uy);
            c[3] = b + 0.35 * e + (fit < 0.5 ? (0.5 - fit) * 0.8 : 0.0);
        }
        mSure++;
        settle(L);
        mark(q);
        lead(false);
    }

    // how well a direction fits the line around a place: 1 the same way, -1 against it
    private function along(at, i, ux, uy) {
        var S = mLine.s;
        var a = i;
        var b = i + 1;
        while (a > 0 && S[a] > at - 8) { a--; }
        while (b < mLine.n - 1 && S[b] < at + 8) { b++; }
        var dx = mLine.x[b] - mLine.x[a];
        var dy = mLine.y[b] - mLine.y[a];
        var l = Math.sqrt(dx * dx + dy * dy);
        return l > 0 ? (dx * ux + dy * uy) / l : 0.0;
    }

    private function lead(now) {
        var best = null;
        var mine = null;
        var away = 1.0e9;
        for (var i = 0; i < mRace.size(); i++) {
            var c = mRace[i];
            var d = c[0] < s ? s - c[0] : c[0] - s;
            if (best == null || c[3] < best[3]) { best = c; }
            if (d < away) { away = d; mine = c; }
        }
        if (best == null) { return; }
        var by = mSure * 0.4;
        if (by > 2) { by = 2.0; }
        if (now || away > 80 || best[3] < mine[3] - by) {
            s = best[0];
            off = best[1];
            mSeg = best[2];
        }
    }
}
`},"source/Trial.mc":{t:`// The trial walk: the day in fast motion, so that everybody can see at home how the watch guides. The same pages, arrows, buzzes
// and sentences as outside, only the places come from here. Nothing is recorded and "Go on" stays where it was.
import Toybox.Lang;
import Toybox.Math;
import Toybox.Timer;
import Toybox.WatchUi;

var gTrial = null;

class Trial {
    private var mTimer = null;
    private var mAt = 0.0;          // metres along the way
    private var mNow = 0;           // its own clock in milliseconds: a real walker needs three seconds for four metres
    private var mEnd = 0;           // half seconds since the finish

    function start() {
        fresh(true);
        gTrial = self;
        gGuide.begin();
        place();
        gVoice.say(:go);
        showPage(MAP, true);
        toast("START: to the next turn");
        mTimer = new Timer.Timer();
        mTimer.start(method(:walk), 500, true);
    }

    // four metres every half second where there is something to see, sixteen in between
    function walk() {
        var g = gGuide;
        if (g.arrived) {
            mEnd++;
            if (mEnd > 12) { stop(); }
            return;
        }
        var n = slow() ? 1 : 2;
        for (var i = 0; i < n && !g.arrived; i++) {
            mAt += 4 * n;
            mNow += 3000 * n;
            place();
        }
        refresh();
    }

    private function slow() {
        var t = gGuide.turn();
        return mAt < 60 || gGuide.message() != null || t != null && t[0] < 75;
    }

    // what the satellites would say at this place
    private function place() {
        var l = gLine;
        var at = mAt > l.length() ? l.length() : mAt;
        var x = l.between(l.x, at);
        var y = l.between(l.y, at);
        var a = at < 8 ? 0.0 : at - 8;
        var b = at + 8 > l.length() ? l.length() : at + 8;
        var q = l.place(x, y).toDegrees();
        gGuide.move(q[0], q[1], Math.atan2(l.between(l.x, b) - l.between(l.x, a), l.between(l.y, b) - l.between(l.y, a)), 1.33, 6, mNow);
        gGuide.height = l.between(l.z, at);
    }

    // START: on to just before the next turn or place
    function skip() {
        var l = gLine;
        var to = l.length() - 90;
        for (var i = 0; i < l.turns.size(); i++) { if (l.turns[i][0] > mAt + 110) { if (l.turns[i][0] - 80 < to) { to = l.turns[i][0] - 80.0; } break; } }
        for (var i = 0; i < l.places.size(); i++) { if (l.places[i][0] > mAt + 110) { if (l.places[i][0] - 80 < to) { to = l.places[i][0] - 80.0; } break; } }
        if (to < mAt + 20) { return; }
        mAt = to;
        mNow += 6000;
        gGuide.enter(mAt);
        place();
        WatchUi.requestUpdate();
    }

    // back to the page with the whole route
    function stop() {
        if (mTimer != null) { mTimer.stop(); mTimer = null; }
        gTrial = null;
        gVoice.hush();
        fresh(false);
        showPage(ROUTE, true);
    }

    private function fresh(trial) {
        gGuide.close();
        gGuide = new Guide(gLine, 0);
        gGuide.trial = trial;
    }
}

// metres from here to the route, by the last place somebody knows of, or null
function farAway() {
    if (gGuide.off != null) { return gGuide.off; }
    var at = whereabouts();
    if (at == null) { return null; }
    var l = gLine;
    var x = l.east(at[1]);
    var y = l.north(at[0]);
    var best = null;
    for (var i = 0; i < l.n; i += 4) {
        var dx = l.x[i] - x;
        var dy = l.y[i] - y;
        var d = dx * dx + dy * dy;
        if (best == null || d < best) { best = d; }
    }
    return Math.sqrt(best);
}

// a trial walk makes sense as long as the real one has not begun
function mayTry() { return gGuide.joined == null && !gGuide.home && (gRec == null || gRec.session == null); }

// START on the page of the route. Somebody who is far from it probably sits at home and wants to see how it works.
// As long as the satellites are silent the place is only a guess: then it has to be really far
function setOut(record) {
    var d = farAway();
    if (d == null || d < (gGuide.off == null ? 20000 : 3000)) { begin(record); return; }
    var menu = new WatchUi.Menu2({:title => kmText(d) + " away"});
    menu.addItem(new WatchUi.MenuItem("Trial walk", "See how it guides you", :trial, {}));
    menu.addItem(new WatchUi.MenuItem("Start anyway", record ? "With recording" : "Without recording", :start, {}));
    WatchUi.pushView(menu, new FarDelegate(record), WatchUi.SLIDE_UP);
}

class FarDelegate extends WatchUi.Menu2InputDelegate {
    private var mRecord;

    function initialize(record) {
        Menu2InputDelegate.initialize();
        mRecord = record;
    }

    function onSelect(item) {
        var id = item.getId();
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        if (id == :trial) { new Trial().start(); } else { begin(mRecord); }
    }
}
`},"source/Wireless.mc":{t:`// Routes without a cable. A route is one line of text. It comes through the settings of this app on the phone,
// where somebody pastes it, or from the Headland website, for tours that are newer than this app.
import Toybox.Application;
import Toybox.Communications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.WatchUi;

const SITE = "https://yannicksutter2008-del.github.io/headland/data/watch/";
const KEEP = 24;        // more than this many routes push the oldest one out

/* ---------- the text ---------- */
// name; goal; two numbers for help; figures; line; grades; forks; places and their names; summits and their names; check
const PARTS = 14;

function cut(text, mark) {
    var out = [];
    var rest = text;
    var i = rest.find(mark);
    while (i != null) {
        out.add(rest.substring(0, i));
        rest = rest.substring(i + 1, rest.length());
        i = rest.find(mark);
    }
    out.add(rest);
    return out;
}

// letters to numbers: five bits in each, the sixth says that more follow
function fives(text) {
    var out = [];
    var c = text.toCharArray();
    var v = 0;
    var shift = 0;
    for (var i = 0; i < c.size(); i++) {
        var k = c[i].toNumber();
        k = k >= 97 ? k - 71 : (k == 95 ? 63 : (k >= 65 ? k - 65 : (k >= 48 ? k + 4 : 62)));
        v = v | ((k & 31) << shift);
        if ((k & 32) != 0) {
            shift += 5;
        } else {
            out.add((v & 1) == 1 ? -((v + 1) >> 1) : v >> 1);
            v = 0;
            shift = 0;
        }
    }
    return out;
}

// the parts of a code, or null when something is missing. What stands before and behind it does not matter.
function unpack(text) {
    if (!(text instanceof Lang.String)) { return null; }
    var a = text.find("HL1;");
    if (a == null) { return null; }
    var f = cut(text.substring(a, text.length()), ";");
    if (f.size() < PARTS) { return null; }
    var sum = 0;
    for (var i = 0; i < PARTS - 1; i++) {
        var c = f[i].toCharArray();
        for (var k = 0; k < c.size(); k++) {
            var n = c[k].toNumber();
            if (n < 127) { sum = (sum * 3 + n) % 99991; }       // accents may have changed on the way
        }
    }
    var end = fives(f[PARTS - 1]);
    return end.size() > 0 && end[0] == sum ? f : null;
}

// one day as the loader wants it
function dayOf(f) {
    var h = fives(f[5]);        // metres, metres up, minutes, points, unit of the line, unit of the heights
    var at = 0;
    var g = [];
    var q = fives(f[7]);
    for (var i = 0; i + 1 < q.size(); i += 2) { at += q[i] * 10; g.add([at, q[i + 1]]); }
    var v = [];
    at = 0;
    q = fives(f[8]);
    for (var i = 0; i + 1 < q.size(); i += 2) { at += q[i] * 5; v.add([at, q[i + 1] * 5]); }
    var w = [];
    at = 0;
    q = fives(f[9]);
    var n = cut(f[10], "*");
    for (var i = 0; i + 1 < q.size() && i / 2 < n.size(); i += 2) { at += q[i] * 10; w.add([at, q[i + 1], n[i / 2], 0]); }
    var p = [];
    q = fives(f[11]);
    n = cut(f[12], "*");
    for (var i = 0; i + 3 < q.size() && i / 4 < n.size(); i += 4) { p.add([n[i / 4], q[i], q[i + 1], q[i + 2], q[i + 3]]); }
    return {"l" => h[0], "m" => h[2], "c" => h[3], "u" => h[4], "k" => h[5], "p" => [f[6]], "g" => g, "v" => v, "w" => w, "h" => p};
}

/* ---------- the shelf ---------- */
// [[key, name, metres, metres up, minutes, grade], ...], the newest last
function routes() {
    var v = Application.Storage.getValue("routes");
    return v == null ? [] : v;
}

// puts a code on the shelf: the name of the route, or null when the code is damaged
function keep(text) {
    var f = unpack(text);
    if (f == null) { return null; }
    var was = routes();
    var list = [];
    var key = null;
    var most = 0;
    for (var i = 0; i < was.size(); i++) {
        var n = was[i][0].substring(1, was[i][0].length()).toNumber();
        if (n > most) { most = n; }
        if (was[i][1].equals(f[1])) { key = was[i][0]; } else { list.add(was[i]); }      // the same name again is a newer version
    }
    if (key == null) { key = "r" + (most + 1); }
    var text_ = "";
    for (var i = 0; i < PARTS; i++) { text_ += f[i] + ";"; }
    var h = fives(f[5]);
    var hard = 0;
    var g = fives(f[7]);
    for (var i = 1; i < g.size(); i += 2) { if (g[i] > hard) { hard = g[i]; } }
    while (list.size() >= KEEP) {
        Application.Storage.deleteValue(list[0][0]);
        list = list.slice(1, null);
    }
    Application.Storage.setValue(key, text_);
    list.add([key, f[1], h[0], h[1], h[2], hard]);
    Application.Storage.setValue("routes", list);
    return f[1];
}

function drop(key) {
    var list = routes();
    var out = [];
    for (var i = 0; i < list.size(); i++) { if (!list[i][0].equals(key)) { out.add(list[i]); } }
    Application.Storage.deleteValue(key);
    Application.Storage.setValue("routes", out);
}

// Looks into the settings: null when nothing has come, the name of the route, or "" when the code is not complete.
function inbox() {
    try {
        var t = Application.Properties.getValue("route");
        if (!(t instanceof Lang.String) || t.length() < 5) { return null; }
        Application.Properties.setValue("route", "");       // the next one finds an empty field
        var n = keep(t);
        return n == null ? "" : n;
    } catch (e) {
        return "";
    }
}

// number and name when a route is one day of a longer tour, such as "3 Tour du Mont Blanc"
function dayName(name) {
    var i = name.find(" ");
    if (i == null || i > 2) { return null; }
    var n = name.substring(0, i).toNumber();
    return n == null || n < 1 ? null : [n, name.substring(i + 1, name.length())];
}

// the routes for a menu: the newest first, but the days of one tour in their order
function shelf() {
    var list = routes();
    var out = [];
    for (var i = list.size() - 1; i >= 0; i--) {
        var d = dayName(list[i][1]);
        var at = out.size();
        for (var k = 0; d != null && k < out.size(); k++) {
            var o = dayName(out[k][1]);
            if (o != null && o[1].equals(d[1])) {
                if (o[0] > d[0]) { at = k; break; }
                at = k + 1;
            }
        }
        var next = [];
        for (var k = 0; k < at; k++) { next.add(out[k]); }
        next.add(list[i]);
        for (var k = at; k < out.size(); k++) { next.add(out[k]); }
        out = next;
    }
    return out;
}

/* ---------- the menu ---------- */
function routeMenu() {
    var menu = new WatchUi.Menu2({:title => "My routes"});
    var list = shelf();
    for (var i = 0; i < list.size(); i++) {
        var e = list[i];
        menu.addItem(new WatchUi.MenuItem(e[1], kmText(e[2]) + "  " + hoursText(e[4]) + " h" + (e[5] > 0 ? "  T" + e[5] : ""), e[0], {}));
    }
    menu.addItem(new WatchUi.MenuItem("Send a route", "How it works", :how, {}));
    menu.addItem(new WatchUi.MenuItem("New tours", "From the website", :fresh, {}));
    if (list.size() > 0) { menu.addItem(new WatchUi.MenuItem("Remove a route", null, :remove, {})); }
    return [menu, new RouteDelegate()];
}

class RouteDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }

    function onSelect(item) {
        var id = item.getId();
        if (id == :how) {
            WatchUi.pushView(new TextPage("Send a route", "In Headland on your phone: On the watch, then Copy the code. In the Connect IQ app: Headland, Settings, Route code. Paste and save."), new WatchUi.BehaviorDelegate(), WatchUi.SLIDE_LEFT);
        } else if (id == :fresh) {
            new Fetcher().list();
        } else if (id == :remove) {
            var menu = new WatchUi.Menu2({:title => "Remove"});
            var list = shelf();
            for (var i = 0; i < list.size(); i++) { menu.addItem(new WatchUi.MenuItem(list[i][1], kmText(list[i][2]), list[i][0], {})); }
            WatchUi.pushView(menu, new RemoveDelegate(), WatchUi.SLIDE_LEFT);
        } else {
            openTour(id);
        }
    }
}

class RemoveDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }
    function onSelect(item) {
        drop(item.getId());
        WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
        var m = routeMenu();
        WatchUi.switchToView(m[0], m[1], WatchUi.SLIDE_RIGHT);
    }
}

// a few words that need a whole page
class TextPage extends WatchUi.View {
    var mTitle;
    var mText;
    private var mArea = null;

    function initialize(title, text) {
        View.initialize();
        mTitle = title;
        mText = text;
    }

    function onUpdate(dc) {
        var w = dc.getWidth();
        var h = dc.getHeight();
        blank(dc);
        dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.15, Graphics.FONT_TINY, mTitle);
        if (mArea == null) {
            mArea = new WatchUi.TextArea({:text => mText, :color => Graphics.COLOR_WHITE, :font => [Graphics.FONT_TINY, Graphics.FONT_XTINY], :justification => Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER,
                :locX => WatchUi.LAYOUT_HALIGN_CENTER, :locY => h * 0.22, :width => w * 0.8, :height => h * 0.62});
        }
        mArea.draw(dc);
    }
}

/* ---------- the website ---------- */
class Fetcher {
    private var mBar = null;
    private var mTour = null;       // [name, region, metres, metres up, minutes, grade, days, number on the website]
    private var mDay = 0;
    private var mOver = false;

    function initialize() { }

    private function ask(file, back) {
        Communications.makeWebRequest(SITE + file, null, {:method => Communications.HTTP_REQUEST_METHOD_GET, :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON}, back);
    }

    function list() {
        mBar = new WatchUi.ProgressBar("Asking the website", null);
        WatchUi.pushView(mBar, new FetchDelegate(self), WatchUi.SLIDE_LEFT);
        ask("new.json", method(:onList));
    }

    function stop() {
        mOver = true;
        Communications.cancelAllRequests();
    }

    private function tell(title, text) { WatchUi.switchToView(new TextPage(title, text), new WatchUi.BehaviorDelegate(), WatchUi.SLIDE_LEFT); }

    private function fail(code) {
        // from -1 to -199 and at -300 the phone or its connection is missing, everything else is the fault of the website
        if (code < 0 && code > -200 || code == -300) { tell("No connection", "The watch reaches the website over your phone. Open Garmin Connect on it, keep it near and try again."); }
        else { tell("No answer", "The website did not answer as expected (" + code + "). Please try again later."); }
    }

    function onList(code, data) {
        if (mOver) { return; }
        if (code != 200 || !(data instanceof Lang.Dictionary) || data["t"] == null) { fail(code); return; }
        var t = data["t"];
        if (t.size() == 0) { tell("Nothing new", "All tours of the website are already in this app."); return; }
        var menu = new WatchUi.Menu2({:title => "New tours"});
        for (var i = 0; i < t.size(); i++) {
            var e = t[i];
            menu.addItem(new WatchUi.MenuItem(e[0], kmText(e[2]) + "  " + (e[6] > 1 ? e[6] + " days" : hoursText(e[4]) + " h") + "  T" + e[5], e, {}));
        }
        WatchUi.switchToView(menu, new NewDelegate(self), WatchUi.SLIDE_LEFT);
    }

    function take(tour) {
        mTour = tour;
        mDay = 0;
        mBar = new WatchUi.ProgressBar("Loading", 0.0);
        WatchUi.pushView(mBar, new FetchDelegate(self), WatchUi.SLIDE_LEFT);
        ask(mTour[7] + "-0.json", method(:onDay));
    }

    function onDay(code, data) {
        if (mOver) { return; }
        var ok = false;
        if (code == 200 && data instanceof Lang.Dictionary) {
            try { ok = keep(data["c"]) != null; } catch (e) { ok = false; }
        }
        if (!ok) { fail(code); return; }
        mDay++;
        mBar.setProgress(mDay * 100.0 / mTour[6]);
        if (mDay < mTour[6]) { ask(mTour[7] + "-" + mDay + ".json", method(:onDay)); return; }
        toast("Saved: " + mTour[0]);
        WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);        // the bar, then the list of new tours becomes the shelf
        var m = routeMenu();
        WatchUi.switchToView(m[0], m[1], WatchUi.SLIDE_LEFT);
    }
}

class FetchDelegate extends WatchUi.BehaviorDelegate {
    var mWork;
    function initialize(work) { BehaviorDelegate.initialize(); mWork = work; }
    function onBack() { mWork.stop(); return false; }
}

class NewDelegate extends WatchUi.Menu2InputDelegate {
    var mWork;
    function initialize(work) { Menu2InputDelegate.initialize(); mWork = work; }
    function onSelect(item) { mWork.take(item.getId()); }
}
`},"source/Words.mc":{t:`// Which sentence fits: names of the recordings in resources-voice.
import Toybox.Lang;

// the sentence for a fork: metres to it, angle, and the angle of the one that follows at once or null.
// From afar "in fifty metres", close by only "next".
function forkClip(d, a, then) {
    var b = a < 0 ? -a : a;
    if (d < 40) {
        if (b < 35) { return a < 0 ? :near_keep_l : :near_keep_r; }
        if (b < 115) { return a < 0 ? :near_turn_l : :near_turn_r; }
        if (b < 160) { return a < 0 ? :near_sharp_l : :near_sharp_r; }
        return a < 0 ? :near_back_l : :near_back_r;
    }
    var k = then == null ? 0 : (then < 0 ? 1 : 2);
    if (b < 35) { return a < 0 ? [:keep_l, :keep_l_l, :keep_l_r][k] : [:keep_r, :keep_r_l, :keep_r_r][k]; }
    if (b < 115) { return a < 0 ? [:turn_l, :turn_l_l, :turn_l_r][k] : [:turn_r, :turn_r_l, :turn_r_r][k]; }
    if (b < 160) { return a < 0 ? [:sharp_l, :sharp_l_l, :sharp_l_r][k] : [:sharp_r, :sharp_r_l, :sharp_r_r][k]; }
    return a < 0 ? [:back_l, :back_l_l, :back_l_r][k] : [:back_r, :back_r_l, :back_r_r][k];
}

function gradeClip(g) {
    return g == 3 ? :hard3 : (g == 4 ? :hard4 : (g == 5 ? :hard5 : :hard6));
}

// hut, summit, pass and water; for everything else the watch stays quiet
function placeClip(kind) {
    return kind == 1 ? :hut : (kind == 2 ? :summit : (kind == 3 ? :pass : (kind == 4 ? :water : null)));
}
`},"voice/Voice.mc":{t:`// Speaks: short sentences, recorded in advance, because a watch app cannot turn text into speech.
// For watches that let apps use their loudspeaker. All others get the class in the folder "quiet", see monkey.jungle.
import Toybox.Application;
import Toybox.Audio;
import Toybox.Lang;
import Toybox.System;

class Voice {
    var on = false;
    private var mClip = null;       // what is playing; it must not be cleared away before its end
    private var mSince = 0;

    function initialize() {
        var v = Application.Storage.getValue("voice");
        on = can() && v != false;
    }

    function can() { return (Toybox has :Audio) && (Audio has :Output); }

    function turn(v) {
        on = v && can();
        Application.Storage.setValue("voice", on);
        if (on) { say(:hello); } else { hush(); }
    }

    // true when the watch speaks. A new sentence ends the one before it
    function say(name) {
        if (!on || name == null) { return false; }
        try {
            hush();
            mClip = Application.loadResource(clip(name));
            Audio.Output.play(mClip, 0);
            mSince = System.getTimer();
            return true;
        } catch (e) {
            return false;
        }
    }

    // a sentence is on its way: what can wait a second should wait
    function busy() {
        if (mClip == null || System.getTimer() - mSince > 8000) { return false; }
        try { return Audio.Output.getState() == Audio.Output.PLAYBACK_PLAYING; } catch (e) { return false; }
    }

    function hush() {
        try {
            if (mClip != null && Audio.Output.getState() == Audio.Output.PLAYBACK_PLAYING) { Audio.Output.stop(); }
        } catch (e) { mClip = null; }
    }

    private function clip(name) {
        switch (name) {
            case :near_keep_l: return Rez.Audios.near_keep_l;
            case :keep_l: return Rez.Audios.keep_l;
            case :keep_l_l: return Rez.Audios.keep_l_l;
            case :keep_l_r: return Rez.Audios.keep_l_r;
            case :near_keep_r: return Rez.Audios.near_keep_r;
            case :keep_r: return Rez.Audios.keep_r;
            case :keep_r_l: return Rez.Audios.keep_r_l;
            case :keep_r_r: return Rez.Audios.keep_r_r;
            case :near_turn_l: return Rez.Audios.near_turn_l;
            case :turn_l: return Rez.Audios.turn_l;
            case :turn_l_l: return Rez.Audios.turn_l_l;
            case :turn_l_r: return Rez.Audios.turn_l_r;
            case :near_turn_r: return Rez.Audios.near_turn_r;
            case :turn_r: return Rez.Audios.turn_r;
            case :turn_r_l: return Rez.Audios.turn_r_l;
            case :turn_r_r: return Rez.Audios.turn_r_r;
            case :near_sharp_l: return Rez.Audios.near_sharp_l;
            case :sharp_l: return Rez.Audios.sharp_l;
            case :sharp_l_l: return Rez.Audios.sharp_l_l;
            case :sharp_l_r: return Rez.Audios.sharp_l_r;
            case :near_sharp_r: return Rez.Audios.near_sharp_r;
            case :sharp_r: return Rez.Audios.sharp_r;
            case :sharp_r_l: return Rez.Audios.sharp_r_l;
            case :sharp_r_r: return Rez.Audios.sharp_r_r;
            case :near_back_l: return Rez.Audios.near_back_l;
            case :back_l: return Rez.Audios.back_l;
            case :back_l_l: return Rez.Audios.back_l_l;
            case :back_l_r: return Rez.Audios.back_l_r;
            case :near_back_r: return Rez.Audios.near_back_r;
            case :back_r: return Rez.Audios.back_r;
            case :back_r_l: return Rez.Audios.back_r_l;
            case :back_r_r: return Rez.Audios.back_r_r;
            case :hello: return Rez.Audios.hello;
            case :go: return Rez.Audios.go;
            case :hard3: return Rez.Audios.hard3;
            case :hard4: return Rez.Audios.hard4;
            case :hard5: return Rez.Audios.hard5;
            case :hard6: return Rez.Audios.hard6;
            case :hut: return Rez.Audios.hut;
            case :summit: return Rez.Audios.summit;
            case :water: return Rez.Audios.water;
            case :silent: return Rez.Audios.silent;
            case :turnback: return Rez.Audios.turnback;
            case :nolight: return Rez.Audios.nolight;
            case :off: return Rez.Audios.off;
            case :still: return Rez.Audios.still;
            case :again: return Rez.Audios.again;
            case :start: return Rez.Audios.start;
            case :home: return Rez.Audios.home;
            case :there: return Rez.Audios.there;
            case :half: return Rez.Audios.half;
            case :same: return Rez.Audios.same;
            case :onward: return Rez.Audios.onward;
            case :pass: return Rez.Audios.pass;
        }
        return null;
    }
}
`}};export{n as FILES};
