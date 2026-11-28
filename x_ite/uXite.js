class uXite{
        constructor(browser, scene, viewpoint=null){

            this.browser = browser;
            this.scene = scene;
    
            this.boxes = [];
            this.spheres = [];
            this.cylinders = [];
            this.cones = [];

            this.viewpoints = []

 

            
                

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

        pos(x=0, y=0, z=0) {
            this.transform.translation = new X3D.SFVec3f(x, y, z);
            return this;
        }

        rotate(xa=0,ya=1,za=0,angle=Math.PI/4) {
            this.transform.rotation = new X3D.SFRotation(xa,yz,za,angle);
            return this;
        }

        size(x=1, y=1, z=1) {
            this.transform.scale = new X3D.SFVec3f(x,y,z);
            return this;
        }

        color(r=1, g=1, b=1) {
            // console.log("color:",c);
            this.material.diffuseColor = new X3D.SFColor(r, g, b);
            return this;
        }

        addLink(url="https://soriki.com/x3d", target = "_blank") {

            this.addTouchSensor(() => {
                window.open(url, target);
            });

            return this;
        }

        image(imgURL = "./images/FullMoon2010.jpeg"){
            this.texture = this.scene.createNode("ImageTexture");
            this.texture.url = new X3D.MFString(imgURL);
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

        videoLoad(videoURL = "./video/shark-clip.mp4", loop=false){
            this.movieTexture = this.scene.createNode("MovieTexture");
            this.movieTexture.url = new X3D.MFString(videoURL);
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
            x = 5, y=5, z=5,
            callback = null
        ) {

            this.proximitySensor =
                this.scene.createNode("ProximitySensor");

            this.proximitySensor.size = new X3D.SFVec3f(x, y, z);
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
