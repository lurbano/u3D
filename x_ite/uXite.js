class uXite{
        constructor(browser, scene, viewpoint=null){

            this.browser = browser;
            this.scene = scene;
    
            this.boxes = [];
            this.spheres = [];
            this.cylinders = [];
            this.cones = [];

            //default viewpoint
            // this.defaultViewpoint = scene.createNode("Viewpoint");
            // this.defaultViewpoint.position = new X3D.SFVec3f(0, 0, 10);
            // this.defaultViewpoint.set_bind = true;

            // scene.rootNodes.push(this.defaultViewpoint);

            this.viewpoints = []

            if (viewpoint) {
                this.viewpoints.push(viewpoint);
            }
            else {
                this.addViewpoint({
                    position    : new X3D.SFVec3f(0, 0, 10),
                    orientation : new X3D.SFRotation(0, 0, 1, 0),
                    description : "Default (hallway)",
                    bind        : true
                });
            }

            
                

        }

        addViewpoint(params={}){

            let defaults = {
                position: new X3D.SFVec3f(0, 0, 10),
                orientation: new X3D.SFRotation(0, 0, 1, 0),
                description: "",
                bind: false
            }
        
            params = {...defaults, ...params};

            const viewpoint = this.scene.createNode("Viewpoint");
            viewpoint.position = params.position;
            viewpoint.orientation = params.orientation;
            viewpoint.description = params.description || `Viewpoint ${this.viewpoints.length + 1}`;

            this.scene.rootNodes.push(viewpoint);
            this.viewpoints.push(viewpoint);

            if (params.bind) {
                viewpoint.set_bind = true;
            }

            return viewpoint;

        }

        addBox(){
            const box = new uBox(this.scene);
            this.boxes.push(box);
            return box;
        }
        addSphere(){
            const sphere = new uSphere(this.scene);
            this.spheres.push(sphere);
            return sphere;
        }
        addCylinder(){
            const cylinder = new uCylinder(this.scene);
            this.cylinders.push(cylinder);
            return cylinder;
        }
        addCone(){
            const cone = new uCone(this.scene);
            this.cones.push(cone);
            return cone;
        }

    }


    class uPrimitive{
        constructor(scene, primitiveType="Box"){
            const uVec = X3D.SFVec3f; //shortcut
            const uRot = X3D.SFRotation;
            const uColor = X3D.SFColor;
            
            this.scene = scene;
            this.transform  = this.scene .createNode ("Transform");
            this.shape      = scene .createNode ("Shape");
            this.appearance = scene .createNode ("Appearance");
            this.material   = scene .createNode ("Material");
            this.primitive  = scene .createNode (primitiveType);
 
            this.material  .diffuseColor    = new uColor(1,0,0);
            this.primitive .size            = new uVec(1,1,1);
            
            this.appearance .material       = this.material;
            this.shape      .appearance     = this.appearance;
            this.shape      .geometry       = this.primitive;

            this.transform.children.push(this.shape);
            this.scene.rootNodes.push(this.transform);
        }

        addTouchSensor(callback = null) {

            this.touchSensor = this.scene.createNode("TouchSensor");

            // Attach sensor to the Transform
            this.transform.children.push(this.touchSensor);

            // Listen for interaction
            this.touchSensor.addFieldCallback(
                "on",
                "isActive",
                (active) => {
                    if (active && callback) {
                        callback(this);
                    }
                }
            );

            return this;
        }

        pos(v = new X3D.SFVec3f(0, 0, 0)) {
            this.transform.translation = v;
            return this;
        }

        rotate(r = new X3D.SFRotation(0, 1, 0, Math.PI / 4)) {
            this.transform.rotation = r;
            return this;
        }

        size(v = new X3D.SFVec3f(1, 1, 1)) {
            this.transform.scale = v;
            return this;
        }

        color(c = new X3D.SFColor(1, 1, 1)) {
            // console.log("color:",c);
            this.material.diffuseColor = c;
            return this;
        }

        addLink(url, target = "_blank") {

            this.addTouchSensor(() => {
                window.open(url, target);
            });

            return this;
        }

        image(imgURL = new X3D.MFString("./images/FullMoon2010.jpeg")){
            this.texture = this.scene.createNode("ImageTexture");
            this.texture.url = imgURL;
            this.appearance.texture = this.texture;
            return this;
        }

        audioLoad(audioURL = "./audio/under-water-splash-3.mp3", volume=1, loop=false){
            this.audio = new Audio(audioURL); //using browser's native Audio API
            this.audio.volume = Math.max(0, Math.min(1, volume)); // from 0 to 1.0
            this.audio.loop = loop;
            return this;
        }

        audioPlay(){
            if (this.audio) {
                //this.audio.currentTime = 0;
                this.audio.play().catch(error => {
                    console.error("Audio playback error:", error);
                });
            }
            return this;
        }

        audioPause() {
            if (this.audio) {
                this.audio.pause();
            }
            return this;
        }

        audioVolume(){
            this.audio.volume = Math.max(0, Math.min(1, value));
            return this;
        }

        audioStop(){
            if (this.audio){
                this.audio.pause();
                this.audio.currentTime = 0;
            }
            return this;
        }

        videoLoad(videoURL = new X3D.MFString("./video/shark-clip.mp4"), loop=false){
            this.movieTexture = this.scene.createNode("MovieTexture");
            this.movieTexture.url = videoURL;
            this.movieTexture.loop = loop;
            this.appearance.texture = this.movieTexture;
            return this;
        }

        videoPlay(){
            if (this.movieTexture){
                this.movieTexture.startTime = this.browserTime();
            }
            return this;
        }

        browserTime(){
            return this.scene.getBrowser().currentTime;
        }

        addProximitySensor(
            size = new X3D.SFVec3f(5, 5, 5),
            callback = null
        ) {

            this.proximitySensor =
                this.scene.createNode("ProximitySensor");

            this.proximitySensor.size = size;
            this.proximitySensor.enabled = true;

            // Attach sensor to the Transform
            this.transform.children.push(this.proximitySensor);

            // Listen for entering and leaving the region
            this.proximitySensor.addFieldCallback(
                "on",
                "isActive",
                (active) => {

                    if (active) {
                        if (callback) {
                            callback(this, true);
                        }
                    }
                    else {
                        if (callback) {
                            callback(this, false);
                        }
                    }

                }
            );

            return this;
        }

        remove(){
            this.transform.remove();
        }
    }

    
    class uBox extends uPrimitive {
        constructor(scene){
            super(scene, "Box");
        }
    }

    class uSphere extends uPrimitive {
        constructor(scene){
            super(scene, "Sphere");
        }
    }

    class uCylinder extends uPrimitive {
        constructor(scene){
            super(scene, "Cylinder");
        }
    }

    class uCone extends uPrimitive {
        constructor(scene){
            super(scene, "Cone");
        }
    }
