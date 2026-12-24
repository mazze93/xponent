// Xponent 0.1 | Mixxx 2.6 | hardware bank A only
var XP = {};
XP.connections = [];
XP.decks = [];
XP.mode = function(on) {
    var msg = [240,0,32,8,0,0,99,14,22,64,0,on ? 1 : 0,247];
    midi.sendSysexMsg(msg, msg.length);
};
XP.led = function(side, note, state) {
    midi.sendShortMsg(144 + side, note, state ? 127 : 0);
};
XP.watch = function(side, note, group, key) {
    var link = engine.makeConnection(group, key, function(v) { XP.led(side, note, v); });
    XP.connections.push(link);
    link.trigger();
};
XP.eq = function(g) { return "[EqualizerRack1_" + g + "_Effect1]"; };
XP.setup = function(s) {
    var g = "[Channel" + (s+1) + "]";
    XP.decks[s] = {group:g, shift:false, vinyl:false, touching:false, held:{}, scroll:0};
    var lights = {2:"sync_enabled",20:"pfl",30:"keylock",32:"reverse",35:"cue_indicator",36:"play",42:"loop_enabled"};
    Object.keys(lights).forEach(function(n) { XP.watch(s, Number(n), g, lights[n]); });
    for (var i=0;i<5;i++) XP.watch(s,23+i,g,"hotcue_"+(i+1)+"_enabled");
    for (var j=0;j<3;j++) XP.watch(s,8+j,XP.eq(g),"button"+(j+1));
    [4,8,16,32].forEach(function(b,k){ XP.watch(s,37+k,g,"beatloop_"+b+"_enabled"); });
    XP.led(s,21,false);
    XP.led(s,44,false);
};
XP.init = function() {
    XP.mode(true);
    XP.setup(0);
    XP.setup(1);
    XP.decks.forEach(function(d){
        ["volume","pregain","rate"].forEach(function(k){engine.softTakeover(d.group,k,true);});
        [1,2,3].forEach(function(i){engine.softTakeover(XP.eq(d.group),"parameter"+i,true);});
    });
    engine.softTakeover("[Master]","crossfader",true);
    engine.softTakeover("[Master]","headMix",true);
};
XP.shutdown = function() {
    XP.connections.forEach(function(link){link.disconnect();});
    XP.connections = [];
    XP.decks.forEach(function(d,s){
        Object.keys(d.held).forEach(function(n){engine.setValue(d.group,d.held[n],0);});
        if(d.touching) engine.scratchDisable(s+1);
    });
    XP.decks = [];
    XP.mode(false);
};
XP.toggle = function(g,k){ engine.setValue(g,k,engine.getValue(g,k) ? 0 : 1); };
XP.input = function(channel,n,v,status) {
    var s = status & 15, type = status & 240;
    if(s===2 && type===176) {
        if(n===7 || n===13) engine.setParameter("[Master]",n===7?"crossfader":"headMix",v/127);
        return;
    }
    var d = XP.decks[s];
    if(!d) return;
    var g = d.group;
    if(type===224) {
        var pitch = n + 128*v;
        engine.setParameter(g,"rate",pitch===8192 ? 0.5 : pitch/16383);
        return;
    }
    if(type===176) {
        if(n===7 || n===11) engine.setParameter(g,n===7?"volume":"pregain",v/127);
        if(n>=8 && n<=10) engine.setParameter(XP.eq(g),"parameter"+(n-7),v/127);
        if(n===22 && v!==64) {
            var delta = v-64;
            if(d.touching) engine.scratchTick(s+1,delta);
            else if(d.shift) {
                d.scroll += delta;
                if(Math.abs(d.scroll)>=4) {
                    engine.setValue("[Library]","MoveVertical",d.scroll>0?1:-1);
                    d.scroll=0;
                }
            } else engine.setValue(g,"jog",delta/8);
        }
        return;
    }
    var down = type===144 && v>0;
    if(n===44) { d.shift=down; d.scroll=0; XP.led(s,n,down); return; }
    if(n===22) {
        if(down && d.vinyl && !d.shift && !d.touching) {
            engine.scratchEnable(s+1,128,33+1/3,0.125,0.00390625);
            d.touching=true;
        } else if(!down && d.touching) {
            engine.scratchDisable(s+1);
            d.touching=false;
        }
        return;
    }
    if(!down) {
        if(d.held[n]) { engine.setValue(g,d.held[n],0); delete d.held[n]; }
        return;
    }
    if(n===21) {
        d.vinyl=!d.vinyl;
        if(d.touching) { engine.scratchDisable(s+1); d.touching=false; }
        XP.led(s,n,d.vinyl);
        return;
    }
    if(n>=8 && n<=10) { XP.toggle(XP.eq(g),"button"+(n-7)); return; }
    var toggle={20:"pfl",30:"keylock",32:"reverse",36:"play"};
    if(toggle[n]) { XP.toggle(g,toggle[n]); return; }
    if(n===19 && (!d.shift || engine.getValue(g,"play"))) return;
    if(n===2 && d.shift) { XP.toggle(g,"sync_enabled"); return; }
    var key = {2:"beatsync",16:"rate_temp_down",17:"rate_temp_up",19:"LoadSelectedTrack",
        28:d.shift?"beatjump_1_backward":"beatjump_4_backward",
        29:d.shift?"beatjump_1_forward":"beatjump_4_forward",
        33:"back",34:"fwd",35:"cue_default",41:d.shift?"loop_halve":"loop_in",
        42:"reloop_exit",43:d.shift?"loop_double":"loop_out"}[n];
    if(n>=23 && n<=27) key="hotcue_"+(n-22)+"_activate";
    if(n>=37 && n<=40) key="beatloop_"+(d.shift?[0.125,0.5,1,2]:[4,8,16,32])[n-37]+"_activate";
    if(key && !d.held[n]) { d.held[n]=key; engine.setValue(g,key,1); }
};
