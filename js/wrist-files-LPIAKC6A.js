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
<li>The watch draws the route on its own map. A watch bought in Europe holds only the map of Europe. For other parts of the world load Garmin\u2019s free map once: on a f\u0113nix 8 hold the middle left button, then Watch Settings, Map &amp; Navigation, Map Manager, TopoActive Maps, Add Map. On older watches hold MENU, then Map, Map Manager. The download needs Wi-Fi and the charging cable.</li>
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
<li><b>UP and DOWN</b> or a swipe change between map, figures, height profile and help.</li>
<li><b>START</b> records the walk or pauses it. It appears in Garmin Connect as a hike.</li>
<li><b>BACK</b> opens the menu: closer, further away, move the map, save and end.</li>
<li>The watch vibrates before every fork, when you are more than 45 m beside the route for a few seconds, when you are back on it, and 160 m before a section graded T3 or harder.</li>
</ul>
<h2>On Windows, or by hand</h2>
<p>Put your watch model into <code>manifest.xml</code>, make a key with OpenSSL, then run in this folder:<br><code>monkeyc -d fenix7 -f monkey.jungle -o Headland.prg -y developer_key.der -r</code></p>
<p>Map data \xA9 OpenStreetMap contributors, Open Database License. Heights from Mapterhorn. Headland is not made or checked by Garmin.</p></html>
`},"manifest.xml":{t:`<?xml version="1.0"?>
<iq:manifest version="3" xmlns:iq="http://www.garmin.com/xml/connectiq">
    <iq:application id="6f3b1c0a9d5e4b7f8a2c41d07e93b6a5" type="watch-app" name="@Strings.AppName" entry="HeadlandApp" launcherIcon="@Drawables.LauncherIcon" minApiLevel="3.3.0" version="2.1.1">
        <iq:products>
            <iq:product id="fenix847mm"/>
        </iq:products>
        <iq:permissions>
            <iq:uses-permission id="Fit"/>
            <iq:uses-permission id="Positioning"/>
        </iq:permissions>
        <iq:languages>
            <iq:language>eng</iq:language>
        </iq:languages>
        <iq:barrels/>
    </iq:application>
</iq:manifest>
`},"monkey.jungle":{t:`project.manifest = manifest.xml
project.typecheck = 0
base.sourcePath = source
base.resourcePath = resources
`},"resources/drawables/drawables.xml":{t:`<drawables>
    <bitmap id="LauncherIcon" filename="launcher_icon.png" />
</drawables>
`},"resources/drawables/launcher_icon.png":{b:"iVBORw0KGgoAAAANSUhEUgAAAEEAAABBCAYAAACO98lFAAAABmJLR0QA/wD/AP+gvaeTAAAF3ElEQVR4nO2c7W+TVRjGr/s8fV3p2rl1ru26tWs3BopsbEDQwcAomAEZxjBARMAAol9MNMQXVESExAmJQwhD5zYBYTKiwT8AEoQYgbmKxMxRiJKsnQGCgBubYz1+KBtsbddnNespW38fz33u51zPlZz7vKRPCRE4DEi5rsyZjHg553wqCBYAZgCaSLkC6ALgA4cXjJ/2+/lRj6f9ZAXQO1QShQucLSpSKm+0r+HE37v70g8qPuK0pceQUVPc1NQTqkNIE845zUV+ooMg5I24xFjB0UrAsske78+DQ2xwQ7PLutjP6MSoMgAACHmccMrtMr8QHLoPt8taAeINQ02TUQDnnJYUetoa+xr6X9btshSC8AMAnTB5seM2J39pYWv7GfRNh7NFRUoADWPEAADQEmf7js+GAn0mSLd860ZdDYhMfkqbdQ0A0PHZUKS0WS4/4MtgtPhaL3ht5HZa54DxY6LViIKBlzLOUC5aiEj8HOWMiE8VLUQoRNMYOCyidYiFLAxAhmgZYuFmFqenwViiDTo7jEUSJsSbCSRJQsaNGxNIoYDjy6+hnzUn5mPHjQnWTVuhf3wmsnfsgsqWHdOx48KE9LWvInVJ4K5DMhhh310Dpk2K2fjCTUgufRIZr781oE2bPxG2rZ/ETINQE7QTHkF2VXXIgmhcsAiml16OiQ5hJihM6XBU14Mlhb/HMW/YGJNCGbUJhnnzQQpFdINqNHBU10FpHvrYQpKErO2fQWW1RalSpp5okoxlC2HfuRdZlVUAG+YjiGDbtgNJkwpkdVcYU2DfUzuihXLYJuiKpyOrcidABOOCRbC8+f6w8jNe2wDjgkXDytHmT0TmR5Wy+jLN8I9C0vpU/QdyO6uysuGsOwRpnL6/TVdYBN7djY6mMxHzjWULYX13C0DDv9HXjp8Af0cHOpubwvZRmNLhPHAEkj5Zlp4+ZJsgGVPg2t8IldkaFNPPKEHPXz7c/u182HzdlGI4dtdGXUcAYNyMEnT+6sa/f/4RFFNlZsG5vxEaVy70M0pw59oV3D5/TtZzZU0HUqvhqK6D2p4TpgMh88OPYZhbFjKssmTCvqsGpFbLEhVWhySF3FFqXHlwHfoO6mz7PT2btiFl4bOynhvZBCLYtm6HbsrQt3B9lVxXPH3gALpxcOythyLNJEtQJAbvKJMmFcB58FsoHx50N8QYbJVVMMybH/mZkaaD+Y23kbZ8pSyBpFDAMLcMt04cw52rV0CSBHvVXuimTpeRLR9lmglqWxZ6b95ETs1+SMmG0HoYg+HpZwJT6HLwFOrv58618HDBhxY/H9X2tafdB8/ScphWr0PayjXDzpeN3y9rifZ3/IOLq5ai85fmkPGwJuhLSuH4fF/UhezOtatQpKZFlTsS9N74G57lz6GrtSUoFtJGjSsP2Z9W/69KHk8G4G4tcX71DdQOZ1AsyASlKR2OmgOQkpNjpS9mKFLT4KxvgMqSOaB9gAlMq4V9Tx1UluC9wGhBabYgp74BClN6f9s9ExhD1o7dSHpM3p7+QUZtd8BZexCSIbCq9Jtg3bgZhqfmidQWUzTjJyDniwNgSbrA6mBatRaWd2QfIUYVt06dAF1au4Lb99QJu+6OB6i3s5MzrVa0DqEQ5zzsjnGsIPy2OR5ImJAwIUDChIQJARImJEwIkDABAPN3d4vWIBR/VxfInWu5BMAhWowoOHCRgcMrWohg2hgYPy1ahWBOM7+fHxWtQiREOMo8nvaTAHyixQjC29rq/ZFVAL3EaYtoNUIgvrkC6GUA0GPIqAFHq2hNMablusVXi7H8NZyf8VlTfvedxf07xgKPt5lzWh1YOkc1nDi92GcABm+bCz1tjcSpAkCHEHkjTxfnfMVkT9uR+xtD/m7m7tQ4BGB8zOSNPC0ctKzwQpt7cCDkAarA422+bvU+CtAro2D59AJ8/XWrd1IoAyDnm+jDgJSfa37Cz1EOomkAWQBuidMvZroA8gLcC46fGPHvWy74TkX6/4T/AFd3iISm7a+8AAAAAElFTkSuQmCC"},"resources/strings/strings.xml":{t:`<strings>
    <string id="AppName">Headland</string>
</strings>
`},"source/Guide.mc":{t:`// Where we are on the line, how far it is, where to turn, and when to speak up.
import Toybox.Activity;
import Toybox.Attention;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Position;
import Toybox.System;
import Toybox.Timer;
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
    var height = null;
    var joined = null;      // metres along the line where the walk met it, null before
    var lost = false;
    var arrived = false;
    var walking = false;    // START was pressed: only then the watch speaks up
    var over = false;       // the walk has been ended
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
    private var mPlan0 = null;      // planned minutes at that place
    private var mLast = null;       // when the satellites last said where we are
    private var mPulse = null;
    private var mDumbAt = null;     // when the watch last told that they are silent

    const DUMB = 25;        // seconds without a place before the page says so

    const LIMIT = 45;       // metres beside the line that still count as on it
    const TELL = 60;        // metres before a turn
    const LATE = 8;         // seconds beside the line before the alarm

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
        mPlan0 = null;
    }

    // START: what the satellites said on the way to the start does not count
    function begin() {
        enter(mFrom);
        walking = true;
        if (mPulse == null) {
            mPulse = new Timer.Timer();
            mPulse.start(method(:pulse), 5000, true);
        }
    }

    // Without satellites nobody calls this app, so every few seconds the page is drawn anyway. One short buzz says that they are gone.
    function pulse() {
        if (over) {
            mPulse.stop();
            mPulse = null;
            return;
        }
        var now = System.getTimer();
        if (quiet() != null && (mDumbAt == null || now - mDumbAt > 600000)) {
            mDumbAt = now;
            buzz(false);
        }
        WatchUi.requestUpdate();
    }

    // seconds since the last place, or null while the satellites are there
    function quiet() {
        if (mLast == null) { return null; }
        var t = (System.getTimer() - mLast) / 1000;
        return t > DUMB ? t : null;
    }

    function fix(info) {
        if (info == null || info.position == null || info.accuracy < Position.QUALITY_POOR) { return; }
        var p = info.position.toDegrees();
        var a = Activity.getActivityInfo();
        if (a != null && a.altitude != null) { height = a.altitude; } else if (info.altitude != null) { height = info.altitude; }
        move(p[0], p[1], info.heading, info.speed, info.accuracy >= Position.QUALITY_GOOD ? 6 : (info.accuracy >= Position.QUALITY_USABLE ? 15 : 40), System.getTimer());
    }

    // separate from fix(), so that it can be tested without a satellite. acc: metres
    function move(la, lo, head, speed, acc, now) {
        lat = la;
        lon = lo;
        var moving = speed == null || speed > 0.3;
        heading = moving ? head : null;
        var dt = mLast == null ? 0.0 : (now - mLast) / 1000.0;
        mLast = now;
        trace.add(line.east(lo), line.north(la), acc, now, speed, heading);
        px = trace.px;
        py = trace.py;
        if (trace.off == null) { return; }      // the first search is still on its way
        s = trace.s;
        off = trace.off;
        nx = line.between(line.x, s);
        ny = line.between(line.y, s);
        if (!walking) { return; }
        if (dt < 30 && !lost && moving) { mMoved += dt; }
        if (joined == null) {
            if (off > 40) { return; }           // not on the way yet: nobody has left it
            joined = s;
        }
        var limit = acc * 1.5;
        if (limit < LIMIT) { limit = LIMIT; }
        if (!lost && off < limit) { learn(); }
        judge(now, dt, limit, moving);
        if (now - mSaved > 60000 && !lost && off < LIMIT) {
            mSaved = now;
            remember(s);
        }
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
            alarm("Off the route", true);
        } else if (lost && mIn >= 3) {
            lost = false;
            alarm("Back on the route", false);
        } else if (lost && (off > mWarnAt * 2 && off > mWarnAt + 60 || now - mWarnTime > 180000)) {
            mWarnAt = off;
            mWarnTime = now;
            alarm("Still off the route", true);
        }
        if (lost || off > limit) { return; }
        // came to the start along the last part of a round tour
        if (mRound && !arrived && togo() < 60 && joined > line.length() * 0.4 && on < line.length() * 0.5) {
            enter(0);
            alarm("The tour starts here", false);
            return;
        }
        if (!arrived && togo() < 40 && s > line.length() * 0.5) {
            arrived = true;
            alarm("You are there", false);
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
            buzz(false);
        }
        var g = line.grades;
        for (var i = 0; i < g.size(); i++) {
            var d = g[i][0] - s;
            if (d > 160) { break; }
            if (d > 5 && i > mCrux && g[i][1] >= 3 && (i == 0 || g[i - 1][1] < g[i][1])) {
                mCrux = i;
                alarm("T" + g[i][1] + " in " + kmText(d), true);
                break;
            }
        }
    }

    // the next fork: [metres to it, angle, its place, angle of the one that follows at once or null], or null
    function turn() {
        var v = line.turns;
        for (var i = 0; i < v.size(); i++) {
            if (v[i][0] > s - 6) { return [v[i][0] - s, v[i][1], v[i][0], i + 1 < v.size() && v[i + 1][0] - v[i][0] < TELL ? v[i + 1][1] : null]; }
        }
        return null;
    }

    function buzz(loud) {
        if (Attention has :vibrate) {
            Attention.vibrate(loud ? [new Attention.VibeProfile(100, 450), new Attention.VibeProfile(0, 200), new Attention.VibeProfile(100, 450)] : [new Attention.VibeProfile(60, 250)]);
        }
        if (loud && (Attention has :playTone)) { Attention.playTone(Attention.TONE_ALERT_HI); }
        if (Attention has :backlight) {
            try { Attention.backlight(true); } catch (e) { loud = false; }
        }
        WatchUi.requestUpdate();
    }

    function alarm(text, loud) {
        note = text;
        noteUntil = System.getTimer() + (loud ? 9000 : 5000);
        buzz(loud);
    }

    function message() {
        if (note != null && System.getTimer() > noteUntil) { note = null; }
        return note;
    }

    function togo() { return line.length() - s; }
    function minutesTo(d) { return (line.between(line.m, d) - line.between(line.m, s)) / 10.0 * factor; }
    function minutesLeft() { return minutesTo(line.length()); }
    function climbLeft() { return line.climbAfter(s); }

    // next place on the way, or null
    function next() {
        var w = line.places;
        for (var i = 0; i < w.size(); i++) { if (w[i][0] > s + 30 && w[i][0] > 60) { return w[i]; } }
        return null;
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
var gLine = null;      // the line of the chosen day
var gGuide = null;     // where we are on that line
var gRec = null;       // the recording
var gLoader = null;    // reads the line of a day
var gSignal = null;    // the distress signal
var gMap = null;       // the live map while it is on the screen
var gHere = null;      // last place the satellites gave us, [lat, lon]

class HeadlandApp extends Application.AppBase {
    function initialize() { AppBase.initialize(); }

    function onStart(state) { }

    function onStop(state) {
        Position.enableLocationEvents(Position.LOCATION_DISABLE, method(:onPosition));
        if (gSignal != null) { gSignal.stop(); }
        if (gRec != null) { gRec.finish(true); }
    }

    function onPosition(info) {
        if (info != null && info.position != null && info.accuracy >= Position.QUALITY_POOR) { gHere = info.position.toDegrees(); }
        if (gGuide != null && !gGuide.over) {
            gGuide.fix(info);
            if (gMap != null) { gMap.follow(); }
        }
        WatchUi.requestUpdate();
    }

    // all satellites the watch can use, chosen by the watch itself where it knows how to
    function listen() {
        var o = {:acquisitionType => Position.LOCATION_CONTINUOUS};
        if (Position has :hasConfigurationSupport) {
            if ((Position has :CONFIGURATION_SAT_IQ) && Position.hasConfigurationSupport(Position.CONFIGURATION_SAT_IQ)) { o.put(:configuration, Position.CONFIGURATION_SAT_IQ); }
            else if ((Position has :CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1_L5) && Position.hasConfigurationSupport(Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1_L5)) { o.put(:configuration, Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1_L5); }
            else if ((Position has :CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1) && Position.hasConfigurationSupport(Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1)) { o.put(:configuration, Position.CONFIGURATION_GPS_GLONASS_GALILEO_BEIDOU_L1); }
        }
        try {
            Position.enableLocationEvents(o.hasKey(:configuration) ? o : Position.LOCATION_CONTINUOUS, method(:onPosition));
        } catch (e) {
            Position.enableLocationEvents(Position.LOCATION_CONTINUOUS, method(:onPosition));
        }
    }

    function getInitialView() {
        listen();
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

// how wide a line of text may be at this height, so that a round screen does not cut it
function room(dc, y, font) {
    var w = dc.getWidth();
    if (System.getDeviceSettings().screenShape != System.SCREEN_SHAPE_ROUND) { return w * 0.92; }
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
        drawArrow(dc, w * 0.5, h * 0.105, h * 0.058, g.way() - (g.heading == null ? 0 : g.heading));
        drawFit(dc, h * 0.23, Graphics.FONT_TINY, kmText(g.off) + (g.heading == null ? " off, north up" : " to the route"));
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

// marks the START button at the upper right of the watch
function drawStart(dc, color) {
    var w = dc.getWidth();
    if (System.getDeviceSettings().screenShape != System.SCREEN_SHAPE_ROUND) { return; }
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
import Toybox.Math;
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

// resources: index = [[continent, region, tours], ...]; one list per region = [[name, metres, metres up, minutes, grade, days, number], ...]
function startMenu() {
    var index = WatchUi.loadResource(Rez.JsonData.index);
    if (index.size() == 1) { return areaMenu(index, 0); }
    var menu = new WatchUi.Menu2({:title => "Headland"});
    var last = Application.Storage.getValue("last");
    if (last != null && last.size() == 6 && last[4] == DATA) { menu.addItem(new WatchUi.MenuItem("Go on", last[3], "last", {})); }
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

// the twelve nearest starts. near = flat list: lat and lon in 1/1000 degree, region, row
function nearMenu(index) {
    var menu = new WatchUi.Menu2({:title => "Near me"});
    if (gHere == null) {
        menu.addItem(new WatchUi.MenuItem("No position yet", "Try again outside", :none, {}));
        return [menu, new NearDelegate(index)];
    }
    var d = WatchUi.loadResource(Rez.JsonData.near);
    var kx = Math.cos(Math.toRadians(gHere[0])) * 111.2;
    var best = [];      // [km, region, row], sorted
    for (var i = 0; i < d.size(); i += 4) {
        var y = (d[i] / 1000.0 - gHere[0]) * 111.2;
        var x = d[i + 1] / 1000.0 - gHere[1];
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
    for (var i = 0; i < best.size(); i++) {
        var a = best[i][1];
        if (!seen.hasKey(a)) { seen.put(a, WatchUi.loadResource(areaId(a))); }
        var e = seen[a][best[i][2]];
        menu.addItem(tourItem(e, best[i][0].format(best[i][0] < 10 ? "%.1f" : "%.0f") + " km away"));
    }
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
        if (id instanceof Lang.Number) {
            m = areaMenu(mIndex, id);
        } else if (id.equals("last")) {
            var last = Application.Storage.getValue("last");
            gTour = new Tour(last[0]);
            startDay(last[1], last[2], last[5]);
            return;
        } else if (id.equals("near")) {
            m = nearMenu(mIndex);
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

class NearDelegate extends WatchUi.Menu2InputDelegate {
    var mIndex;
    function initialize(index) { Menu2InputDelegate.initialize(); mIndex = index; }
    function onSelect(item) {
        if (gHere == null) { return; }
        var m = nearMenu(mIndex);
        WatchUi.switchToView(m[0], m[1], WatchUi.SLIDE_IMMEDIATE);
    }
}

class TourDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }
    function onSelect(item) { openTour(item.getId()); }
}

function openTour(i) {
    gTour = new Tour(i);
    if (gTour.days.size() == 1) { startDay(0, 0, false); return; }
    var menu = new WatchUi.Menu2({:title => "Which day?"});
    for (var d = 0; d < gTour.days.size(); d++) {
        var day = gTour.days[d];
        menu.addItem(new WatchUi.MenuItem((d + 1) + "  " + day[0], kmText(day[1]) + "  " + hoursText(day[3]) + " h", d, {}));
    }
    WatchUi.pushView(menu, new DayDelegate(), WatchUi.SLIDE_LEFT);
}

class DayDelegate extends WatchUi.Menu2InputDelegate {
    function initialize() { Menu2InputDelegate.initialize(); }
    function onSelect(item) { startDay(item.getId(), 0, false); }
}

// Reads the line of the day bit by bit, so that the watch stays awake, then shows the route.
function startDay(d, at, back) {
    if (d >= gTour.days.size()) { d = 0; at = 0; }
    gDay = d;
    gBack = back;
    var bar = new WatchUi.ProgressBar("Loading the route", 0.0);
    WatchUi.pushView(bar, new LoadDelegate(), WatchUi.SLIDE_LEFT);
    gLoader = new Loader(d, at, bar);
    gLoader.start();
}

class LoadDelegate extends WatchUi.BehaviorDelegate {
    function initialize() { BehaviorDelegate.initialize(); }
    function onBack() { return true; }
}
`},"source/Pages.mc":{t:`// The pages. Before the walk: route, profile, help. On the walk: map, figures, your walk, profile, help.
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
import Toybox.Weather;
import Toybox.WatchUi;

const ROUTE = 0;
const MAP = 1;
const FIGURES = 2;
const WALK = 3;
const PROFILE = 4;
const HELP = 5;

function pages() { return gGuide.walking ? [MAP, FIGURES, WALK, PROFILE, HELP] : [ROUTE, PROFILE, HELP]; }

function showPage(k, first) {
    var v;
    if (k == ROUTE) { v = new RoutePage(); }
    else if (k == MAP) { v = new MapPage(); }
    else if (k == FIGURES) { v = new FigurePage(); }
    else if (k == WALK) { v = new WalkPage(); }
    else if (k == PROFILE) { v = new ProfilePage(); }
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
    showPage(MAP, true);
}

/* ---------- before the walk: the whole route on the map of the watch ---------- */
class RoutePage extends WatchUi.MapView {
    function initialize() {
        MapView.initialize();
        setMapMode(WatchUi.MAP_MODE_PREVIEW);
        var d = System.getDeviceSettings();
        var w = d.screenWidth;
        var h = d.screenHeight;
        setScreenVisibleArea((w * 0.16).toNumber(), (h * 0.27).toNumber(), (w * 0.84).toNumber(), (h * 0.7).toNumber());
        setPolyline(polyline(RED, 5, null));
        var l = gLine;
        var a = new WatchUi.MapMarker(l.location(0));
        a.setIcon(WatchUi.MAP_MARKER_ICON_PIN, 0, 0);
        a.setLabel("Start");
        setMapMarker([a]);
        frame();
    }

    function frame() {
        var l = gLine;
        var b = l.box();
        setMapVisibleArea(l.place(b[0], b[3]), l.place(b[2], b[1]));
    }

    function zoom(f) { }

    function onUpdate(dc) {
        MapView.onUpdate(dc);
        if (getMapMode() == WatchUi.MAP_MODE_BROWSE) { return; }
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        var w = dc.getWidth();
        var h = dc.getHeight();
        var l = gLine;
        var day = gTour.days[gDay];
        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, 0, w, h * 0.255);
        dc.fillRectangle(0, h * 0.71, w, h * 0.29);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.12, Graphics.FONT_XTINY, gTour.days.size() > 1 ? (gDay + 1) + "  " + day[0] : gTour.name);
        drawFit(dc, h * 0.195, Graphics.FONT_XTINY, kmText(l.length()) + "  " + hoursText(l.minutes()) + "  " + l.climbAfter(0).toNumber() + " m up");
        var d = gGuide.toStart();
        var near = d != null && (d < 150 || gGuide.off != null && gGuide.off < 60);
        dc.setColor(near ? 0x55FFAA : GREY, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.775, Graphics.FONT_XTINY, d == null ? "Waiting for GPS" : (near ? "GPS ready" : "Start " + kmText(d) + " away"));
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        drawFit(dc, h * 0.868, Graphics.FONT_TINY, "Press START");
        drawStart(dc, 0x55FFAA);
    }
}

/* ---------- on the walk: the live map, centred on us ---------- */
class MapPage extends WatchUi.MapTrackView {
    var mSpan = 450.0;          // metres from the centre to the edge
    var mShown = -1;
    var mFresh = 0;             // how often the view still has to be told its size

    function initialize() {
        MapTrackView.initialize();
        setMapMode(WatchUi.MAP_MODE_PREVIEW);
        var d = System.getDeviceSettings();
        setScreenVisibleArea(0, (d.screenHeight * 0.2).toNumber(), d.screenWidth, (d.screenHeight * 0.8).toNumber());
        paint();
        frame();
        markers();
    }

    // the map takes the size of the view only while it is on the screen
    function onShow() {
        MapTrackView.onShow();
        gMap = self;
        mFresh = 2;
    }

    function onHide() {
        if (gMap == self) { gMap = null; }
        MapTrackView.onHide();
    }

    // called with every new place, never while the page is being drawn
    function follow() {
        if (mFresh > 0) { mFresh--; frame(); }
        if (getMapMode() == WatchUi.MAP_MODE_BROWSE) { return; }
        var here = gLine.indexAt(gGuide.s);
        if (here - mShown > 40 || mShown - here > 40) { paint(); }
    }

    function paint() {
        mShown = gLine.indexAt(gGuide.s);
        setPolyline(polyline(RED, 6, mShown));
    }

    function markers() {
        var l = gLine;
        var out = [];
        for (var i = 0; i < l.places.size() && out.size() < 14; i++) {
            var w = l.places[i];
            var k = new WatchUi.MapMarker(l.location(l.indexAt(w[0])));
            k.setIcon(WatchUi.MAP_MARKER_ICON_PIN, 0, 0);
            k.setLabel(w[2]);
            out.add(k);
        }
        if (out.size() > 0) { setMapMarker(out); }
    }

    // the view follows our place by itself, the box only says how much of the map we see
    function frame() {
        var g = gGuide;
        var l = gLine;
        var i = l.indexAt(g.s);
        var far = g.px == null || g.off == null || g.off > 20000;
        var x = far ? l.x[i] : g.px;
        var y = far ? l.y[i] : g.py;
        setMapVisibleArea(l.place(x - mSpan, y + mSpan), l.place(x + mSpan, y - mSpan));
    }

    function zoom(f) {
        mSpan = mSpan * f;
        if (mSpan < 120) { mSpan = 120.0; }
        if (mSpan > 12000) { mSpan = 12000.0; }
        mFresh = 2;
        frame();
        WatchUi.requestUpdate();
    }

    function onUpdate(dc) {
        var g = gGuide;
        MapTrackView.onUpdate(dc);
        if (getMapMode() == WatchUi.MAP_MODE_BROWSE) { return; }
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        var w = dc.getWidth();
        var h = dc.getHeight();
        if (!drawNote(dc)) {
            var paused = gRec != null && gRec.session != null && !gRec.running();
            dc.setColor(paused ? 0xAA5500 : Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(0, 0, w, h * 0.2);
            dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.125, Graphics.FONT_TINY, paused ? "Paused" : (g.off == null ? "Waiting for GPS" : kmText(g.togo()) + "  " + hoursText(g.minutesLeft())));
        }
        var p = g.next();
        if (p != null) {
            dc.setColor(YELLOW, Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(0, h * 0.8, w, h * 0.2);
            dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.853, Graphics.FONT_XTINY, p[2]);
            drawFit(dc, h * 0.928, Graphics.FONT_XTINY, kmText(p[0] - g.s));
        }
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
        var left = daylight();
        if (left != null) {
            dc.setColor(left < m ? RED : GREY, Graphics.COLOR_TRANSPARENT);
            drawFit(dc, h * 0.888, Graphics.FONT_XTINY, left < 0 ? "It is dark" : "Light for " + hoursText(left));
        }
        drawRecording(dc);
    }

    // minutes until sunset, or null when the watch does not know
    function daylight() {
        var g = gGuide;
        if (g.lat == null || !(Weather has :getSunset)) { return null; }
        var set = Weather.getSunset(new Position.Location({:latitude => g.lat, :longitude => g.lon, :format => :degrees}), Time.now());
        if (set == null) { return null; }
        return (set.value() - Time.now().value()) / 60;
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
    }
}

/* ---------- height profile ---------- */
class ProfilePage extends WatchUi.View {
    function initialize() { View.initialize(); }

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
        var total = l.length();
        var here = x0 + (x1 - x0) * g.s / total;
        var step = w > 300 ? 3 : 2;
        for (var x = x0; x < x1; x += step) {
            var d = total * (x - x0) / (x1 - x0);
            var y = y0 - (l.between(l.z, d) - l.lo) * k;
            dc.setColor(g.walking && x < here ? 0x883322 : 0x3A3F44, Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(x, y, step, y0 - y + 1);
            dc.setColor(gradeColor(l.gradeAt(d)), Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(x, y - 4, step, 5);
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
        if (g.lat != null) {
            drawFit(dc, h * 0.52, Graphics.FONT_TINY, g.lat.format("%.5f"));
            drawFit(dc, h * 0.6, Graphics.FONT_TINY, g.lon.format("%.5f"));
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
        } else if (!gGuide.walking) {
            begin(true);
        } else if (gRec.running()) {
            gRec.pause();
            endMenu();
        } else if (gRec.session == null) {
            gRec.start();
            gGuide.alarm("Recording", false);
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
        if (mKind == MAP) {
            menu.addItem(new WatchUi.MenuItem("Closer", null, :closer, {}));
            menu.addItem(new WatchUi.MenuItem("Further away", null, :further, {}));
        }
        if (mKind == MAP || mKind == ROUTE) { menu.addItem(new WatchUi.MenuItem("Move the map", "BACK returns", :browse, {})); }
        if (gGuide.walking) { menu.addItem(new WatchUi.MenuItem("End the walk", null, :end, {})); }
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
        if (!gGuide.walking) { gGuide.over = true; return false; }
        endMenu();
        return true;
    }
}

function endMenu() {
    var on = gRec != null && gRec.session != null;
    var menu = new WatchUi.Menu2({:title => on ? (gRec.running() ? "Recording" : "Paused") : "Walk"});
    if (on && !gRec.running()) { menu.addItem(new WatchUi.MenuItem("Resume", null, :resume, {})); }
    else { menu.addItem(new WatchUi.MenuItem("Go on", null, :none, {})); }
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
        WatchUi.popView(WatchUi.SLIDE_DOWN);
        if (id == :closer) { mPage.mView.zoom(0.55); }
        else if (id == :further) { mPage.mView.zoom(1.8); }
        else if (id == :browse) { mPage.browse(true); }
        else if (id == :start) { begin(true); }
        else if (id == :follow) { begin(false); }
        else if (id == :end) { endMenu(); }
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
    var i;
    var name;
    var days;     // [[goal, metres, metres up, minutes, number of the line], ...]
    var help;     // [[number, who], ...]

    function initialize(index) {
        i = index;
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
    var lo = 9000;
    var hi = -500;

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

    // the same way walked from the other end
    function reverse() {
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
        var a = x[0];
        var b = y[0];
        var c = a;
        var d = b;
        for (var i = 1; i < n; i++) {
            if (x[i] < a) { a = x[i]; } else if (x[i] > c) { c = x[i]; }
            if (y[i] < b) { b = y[i]; } else if (y[i] > d) { d = y[i]; }
        }
        return [a, b, c, d];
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

// Decodes numbers of five bits per letter, a few hundred per step.
class Loader {
    var mDay;
    var mAt;
    var mBar;
    var mTimer;
    var mData;
    var mLine;
    var mPart = 0;      // which piece of the text
    var mChars = null;
    var mPos = 0;
    var mV = 0;         // number under construction
    var mShift = 0;
    var mField = 0;
    var mSum;
    var mCount;

    function initialize(day, at, bar) {
        mDay = day;
        mAt = at;
        mBar = bar;
        mSum = [0, 0, 0, 0];
    }

    function start() {
        mData = WatchUi.loadResource(dayId(gTour.days[mDay][4]));
        mCount = mData["c"];
        mTimer = new Timer.Timer();
        mTimer.start(method(:step), 50, true);
    }

    function step() {
        var texts = mData["p"];
        var left = 1100;
        while (left > 0) {
            if (mChars == null) {
                if (mPart >= texts.size()) { done(); return; }
                mChars = texts[mPart].toCharArray();
                mPos = 0;
            }
            var end = mChars.size();
            while (left > 0 && mPos < end) {
                var c = mChars[mPos].toNumber();
                // A-Z a-z 0-9 - _
                var v = c >= 97 ? c - 71 : (c == 95 ? 63 : (c >= 65 ? c - 65 : (c >= 48 ? c + 4 : 62)));
                mV = mV | ((v & 31) << mShift);
                if ((v & 32) != 0) {
                    mShift += 5;
                } else {
                    var d = (mV & 1) == 1 ? -((mV + 1) >> 1) : mV >> 1;
                    mSum[mField] += d;
                    mV = 0;
                    mShift = 0;
                    mField++;
                    if (mField == 4) {
                        mField = 0;
                        if (mLine == null) { mLine = new Line(mCount, mSum, mData["w"], mData["g"], mData["v"]); }
                        mLine.add(mSum[0], mSum[1], mSum[2], mSum[3]);
                    }
                }
                mPos++;
                left--;
            }
            if (mPos >= end) { mChars = null; mPart++; }
        }
        mBar.setProgress(mLine == null ? 0.0 : mLine.n * 100.0 / mCount);
    }

    function done() {
        mTimer.stop();
        mLine.stretch(mData["l"].toFloat());
        if (gBack) { mLine.reverse(); }
        gLine = mLine;
        gGuide = new Guide(mLine, mAt);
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
    Application.Storage.setValue("last", [gTour.i, gDay, at.toNumber(), t, DATA, gBack]);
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
`}};export{n as FILES};
