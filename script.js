class coffeeshop {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.interactableobjects = [];
        this.learnedtopics = new Set();
        
        this.moveforward = false;
        this.movebackward = false;
        this.moveleft = false;
        this.moveright = false;
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.prevtime = performance.now();

        this.init();
    }

    init() {
        this.setupthreejs();
        this.createcoffeeshop();
        this.setupcontrols();
        this.setupeventlisteners();
        this.hideloadingscreen();
        this.animate();
    }

    setupthreejs() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2c1810);
        this.scene.fog = new THREE.Fog(0x2c1810, 10, 50);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 1.6, 8);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        document.getElementById('three-container').appendChild(this.renderer.domElement);

        this.setuplighting();

        window.addEventListener('resize', () => this.onwindowresize());
    }

    setuplighting() {
        const ambientlight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientlight);

        const ceilinglight = new THREE.PointLight(0xfff8dc, 0.8, 20);
        ceilinglight.position.set(0, 4, 0);
        ceilinglight.castShadow = true;
        ceilinglight.shadow.mapSize.width = 2048;
        ceilinglight.shadow.mapSize.height = 2048;
        this.scene.add(ceilinglight);

        const accentlight1 = new THREE.PointLight(0xffaa55, 0.4, 10);
        accentlight1.position.set(-5, 2, -5);
        this.scene.add(accentlight1);

        const accentlight2 = new THREE.PointLight(0xffaa55, 0.4, 10);
        accentlight2.position.set(5, 2, -5);
        this.scene.add(accentlight2);

        const windowlight = new THREE.DirectionalLight(0x87ceeb, 0.3);
        windowlight.position.set(10, 5, 10);
        this.scene.add(windowlight);
    }

    createcoffeeshop() {
        this.createfloorandwalls();
        this.createcounter();
        this.createcoffeemachine();
        this.createmenuboard();
        this.createcomputerstation();
        this.createseatingarea();
        this.createdecorations();
    }

    createfloorandwalls() {
        const floorgeometry = new THREE.PlaneGeometry(30, 30);
        const floormaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const floor = new THREE.Mesh(floorgeometry, floormaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        const wallmaterial = new THREE.MeshLambertMaterial({ color: 0xd2b48c });
        
        const backwall = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), wallmaterial);
        backwall.position.set(0, 4, -15);
        this.scene.add(backwall);

        const leftwall = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), wallmaterial);
        leftwall.rotation.y = Math.PI / 2;
        leftwall.position.set(-15, 4, 0);
        this.scene.add(leftwall);

        const rightwall = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), wallmaterial);
        rightwall.rotation.y = -Math.PI / 2;
        rightwall.position.set(15, 4, 0);
        this.scene.add(rightwall);
    }

    createcounter() {
        const countergeometry = new THREE.BoxGeometry(8, 1.2, 2);
        const countermaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        const counter = new THREE.Mesh(countergeometry, countermaterial);
        counter.position.set(0, 0.6, -8);
        counter.castShadow = true;
        counter.receiveShadow = true;
        this.scene.add(counter);

        const registergeometry = new THREE.BoxGeometry(0.8, 0.4, 0.6);
        const registermaterial = new THREE.MeshLambertMaterial({ color: 0x2c2c2c });
        const register = new THREE.Mesh(registergeometry, registermaterial);
        register.position.set(2, 1.4, -8);
        register.castShadow = true;
        register.userData = {
            type: 'frontend',
            name: 'cash register',
            clickable: true
        };
        this.scene.add(register);
        this.interactableobjects.push(register);

        this.addgloweffect(register, 0xff6b35);
    }

    createcoffeemachine() {
        const machinegeometry = new THREE.BoxGeometry(1.5, 2, 1);
        const machinematerial = new THREE.MeshLambertMaterial({ color: 0x2c2c2c });
        const machine = new THREE.Mesh(machinegeometry, machinematerial);
        machine.position.set(-3, 1, -8);
        machine.castShadow = true;
        machine.userData = {
            type: 'backend',
            name: 'coffee machine',
            clickable: true
        };
        this.scene.add(machine);
        this.interactableobjects.push(machine);

        const buttongeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16);
        const buttonmaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
        const button = new THREE.Mesh(buttongeometry, buttonmaterial);
        button.position.set(-3, 1.5, -7.4);
        button.rotation.x = Math.PI / 2;
        this.scene.add(button);

        this.createsteam(machine);
        this.addgloweffect(machine, 0x4ade80);
    }

    createmenuboard() {
        const boardgeometry = new THREE.PlaneGeometry(4, 3);
        const boardmaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
        const board = new THREE.Mesh(boardgeometry, boardmaterial);
        board.position.set(0, 3, -9.9);
        this.scene.add(board);

        const textgeometry = new THREE.PlaneGeometry(3.5, 2.5);
        const textmaterial = new THREE.MeshLambertMaterial({ 
            color: 0xffffff, 
            transparent: true, 
            opacity: 0.9 
        });
        const menutext = new THREE.Mesh(textgeometry, textmaterial);
        menutext.position.set(0, 3, -9.8);
        this.scene.add(menutext);
    }

    createcomputerstation() {
        const deskgeometry = new THREE.BoxGeometry(2, 0.1, 1.2);
        const deskmaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const desk = new THREE.Mesh(deskgeometry, deskmaterial);
        desk.position.set(6, 0.8, -6);
        desk.castShadow = true;
        this.scene.add(desk);

        const computergeometry = new THREE.BoxGeometry(0.3, 0.4, 0.02);
        const computermaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
        const computer = new THREE.Mesh(computergeometry, computermaterial);
        computer.position.set(6, 1.2, -5.8);
        computer.castShadow = true;
        computer.userData = {
            type: 'git',
            name: 'developer computer',
            clickable: true
        };
        this.scene.add(computer);
        this.interactableobjects.push(computer);

        const screenglow = new THREE.PointLight(0x00ff00, 0.3, 2);
        screenglow.position.set(6, 1.2, -5.7);
        this.scene.add(screenglow);

        this.addgloweffect(computer, 0x00ff00);
    }

    createseatingarea() {
        for (let i = 0; i < 3; i++) {
            const tablegroup = new THREE.Group();
            
            const tablegeometry = new THREE.CylinderGeometry(0.6, 0.6, 0.1, 16);
            const tablematerial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
            const table = new THREE.Mesh(tablegeometry, tablematerial);
            table.position.y = 0.8;
            table.castShadow = true;
            tablegroup.add(table);

            for (let j = 0; j < 2; j++) {
                const chairgeometry = new THREE.BoxGeometry(0.4, 0.8, 0.4);
                const chairmaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
                const chair = new THREE.Mesh(chairgeometry, chairmaterial);
                chair.position.set(j === 0 ? -1 : 1, 0.4, 0);
                chair.castShadow = true;
                tablegroup.add(chair);
            }

            tablegroup.position.set(-8 + i * 4, 0, 2);
            this.scene.add(tablegroup);
        }
    }

    createdecorations() {
        for (let i = 0; i < 20; i++) {
            const bean = this.createcoffeebean();
            bean.position.set(
                (Math.random() - 0.5) * 25,
                0.1,
                (Math.random() - 0.5) * 25
            );
            bean.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );
            this.scene.add(bean);
        }

        for (let i = 0; i < 3; i++) {
            const lightgeometry = new THREE.SphereGeometry(0.2, 16, 16);
            const lightmaterial = new THREE.MeshBasicMaterial({ 
                color: 0xfff8dc,
                transparent: true,
                opacity: 0.8 
            });
            const light = new THREE.Mesh(lightgeometry, lightmaterial);
            light.position.set(-6 + i * 6, 3.5, 0);
            this.scene.add(light);
        }
    }

    createcoffeebean() {
        const group = new THREE.Group();
        
        const beangeometry = new THREE.SphereGeometry(0.05, 8, 6);
        const beanmaterial = new THREE.MeshLambertMaterial({ color: 0x6f4e37 });
        const bean = new THREE.Mesh(beangeometry, beanmaterial);
        bean.scale.set(1, 0.8, 0.6);
        group.add(bean);
        
        return group;
    }

    createsteam(parent) {
        const steamgroup = new THREE.Group();
        
        for (let i = 0; i < 10; i++) {
            const steamgeometry = new THREE.SphereGeometry(0.02, 8, 8);
            const steammaterial = new THREE.MeshBasicMaterial({ 
                color: 0xffffff, 
                transparent: true, 
                opacity: 0.4 
            });
            const steamparticle = new THREE.Mesh(steamgeometry, steammaterial);
            
            steamparticle.position.set(
                (Math.random() - 0.5) * 0.3,
                0.5 + Math.random() * 1.5,
                0.3
            );
            
            steamparticle.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.01,
                    Math.random() * 0.03 + 0.01,
                    (Math.random() - 0.5) * 0.01
                ),
                life: Math.random() * 100
            };
            
            steamgroup.add(steamparticle);
        }
        
        steamgroup.position.copy(parent.position);
        this.scene.add(steamgroup);
        this.steamparticles = steamgroup;
    }

    addgloweffect(object, color) {
        const glowgeometry = object.geometry.clone();
        const glowmaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowgeometry, glowmaterial);
        glow.scale.multiplyScalar(1.1);
        glow.position.copy(object.position);
        glow.rotation.copy(object.rotation);
        
        object.userData.glow = glow;
        this.scene.add(glow);
    }

    setupcontrols() {
        this.controls = new THREE.PointerLockControls(this.camera, document.body);

        document.addEventListener('click', () => {
            if (!this.controls.isLocked) {
                this.controls.lock();
            }
        });

        this.controls.addEventListener('lock', () => {
            document.body.classList.add('pointer-locked');
            document.getElementById('instructions').classList.add('fade');
        });

        this.controls.addEventListener('unlock', () => {
            document.body.classList.remove('pointer-locked');
            document.getElementById('instructions').classList.remove('fade');
        });

        this.scene.add(this.controls.getObject());
    }

    setupeventlisteners() {
        document.addEventListener('keydown', (event) => this.onkeydown(event));
        document.addEventListener('keyup', (event) => this.onkeyup(event));

        document.addEventListener('click', (event) => this.onmouseclick(event));
        document.addEventListener('mousemove', (event) => this.onmousemove(event));

        document.getElementById('close-popup').addEventListener('click', () => {
            this.closepopup();
        });

        document.addEventListener('keydown', (event) => {
            if (event.code === 'Escape') {
                this.closepopup();
            }
        });
    }

    onkeydown(event) {
        switch (event.code) {
            case 'ArrowUp':
            case 'KeyW':
                this.moveforward = true;
                break;
            case 'ArrowLeft':
            case 'KeyA':
                this.moveleft = true;
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.movebackward = true;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.moveright = true;
                break;
        }
        document.body.classList.add('interacted');
    }

    onkeyup(event) {
        switch (event.code) {
            case 'ArrowUp':
            case 'KeyW':
                this.moveforward = false;
                break;
            case 'ArrowLeft':
            case 'KeyA':
                this.moveleft = false;
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.movebackward = false;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.moveright = false;
                break;
        }
    }

    onmousemove(event) {
        if (!this.controls.isLocked) return;

        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactableobjects);

        const crosshair = document.getElementById('crosshair');
        if (intersects.length > 0) {
            crosshair.classList.add('hover');
        } else {
            crosshair.classList.remove('hover');
        }
    }

    onmouseclick(event) {
        if (!this.controls.isLocked) return;

        this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactableobjects);

        if (intersects.length > 0) {
            const object = intersects[0].object;
            this.showlearningcontent(object.userData.type, object.userData.name);
        }
    }

    showlearningcontent(type, objectname) {
        const popup = document.getElementById('learning-popup');
        const title = document.getElementById('popup-title');
        const body = document.getElementById('popup-body');

        title.textContent = this.getlearningtitle(type, objectname);
        body.innerHTML = this.getlearningcontent(type);

        popup.classList.remove('hidden');
        this.controls.unlock();

        this.learnedtopics.add(type);
        this.updateprogress();
    }

    getlearningtitle(type, objectname) {
        const titles = {
            git: 'git version control',
            frontend: 'frontend development', 
            backend: 'backend systems'
        };
        return titles[type] || 'learn programming';
    }

    getlearningcontent(type) {
        const content = {
            git: `
                <p>git is like managing different coffee recipes - you can experiment, save versions, and collaborate with other baristas!</p>
                
                <h4>basic git commands:</h4>
                <div class="code-block">git init          # start a new recipe book
git add .         # select ingredients  
git commit        # save the recipe
git branch        # create variations
git merge         # combine recipes</div>

                <div class="highlight">
                    <strong>coffee metaphor:</strong> think of git as your recipe development process. you try different brewing methods, save the good ones, and can always go back to a working recipe if something goes wrong!
                </div>

                <div class="interactive-demo">
                    <h4>try git commands:</h4>
                    <button class="demo-button" onclick="rungitdemo('init')">git init</button>
                    <button class="demo-button" onclick="rungitdemo('add')">git add</button>
                    <button class="demo-button" onclick="rungitdemo('commit')">git commit</button>
                    <div class="demo-output" id="git-output">click a command to see it in action!</div>
                </div>
            `,
            frontend: `
                <p>frontend development is like designing the customer experience in our coffee shop - everything they see and interact with!</p>
                
                <h4>frontend technologies:</h4>
                <ul>
                    <li><strong>html:</strong> the structure (like the shop layout)</li>
                    <li><strong>css:</strong> the styling (colors, fonts, decorations)</li>
                    <li><strong>javascript:</strong> the interactions (ordering system, animations)</li>
                </ul>

                <div class="highlight">
                    <strong>coffee shop analogy:</strong> html is your shop's floor plan, css makes it look beautiful and welcoming, and javascript handles customer interactions like taking orders and processing payments.
                </div>

                <div class="interactive-demo">
                    <h4>build a coffee shop interface:</h4>
                    <button class="demo-button" onclick="buildshopdemo('header')">add header</button>
                    <button class="demo-button" onclick="buildshopdemo('menu')">add menu</button>
                    <button class="demo-button" onclick="buildshopdemo('order')">add order button</button>
                    <div class="demo-output" id="frontend-output">build your coffee shop interface!</div>
                </div>
            `,
            backend: `
                <p>backend development is like the inner workings of our coffee machine - processing orders, managing data, and delivering results!</p>
                
                <h4>backend concepts:</h4>
                <ul>
                    <li><strong>apis:</strong> how customers place orders</li>
                    <li><strong>databases:</strong> where we store recipes and customer info</li>
                    <li><strong>servers:</strong> the kitchen that processes everything</li>
                    <li><strong>logic:</strong> the brewing algorithms</li>
                </ul>

                <div class="highlight">
                    <strong>coffee machine metaphor:</strong> when you press a button on the coffee machine, it processes your request, checks if ingredients are available, follows the brewing recipe, and delivers your coffee - just like a web server!
                </div>

                <div class="interactive-demo">
                    <h4>coffee machine api:</h4>
                    <button class="demo-button" onclick="coffeeapi('espresso')">order espresso</button>
                    <button class="demo-button" onclick="coffeeapi('latte')">order latte</button>
                    <button class="demo-button" onclick="coffeeapi('status')">check status</button>
                    <div class="demo-output" id="backend-output">coffee machine ready for orders!</div>
                </div>
            `
        };
        return content[type] || '<p>learn programming concepts through coffee!</p>';
    }

    closepopup() {
        document.getElementById('learning-popup').classList.add('hidden');
    }

    updateprogress() {
        const dots = document.querySelectorAll('.dot');
        const topics = ['git', 'frontend', 'backend'];
        
        topics.forEach((topic, index) => {
            const dot = dots[index];
            if (this.learnedtopics.has(topic)) {
                dot.classList.add('completed');
                dot.classList.remove('current');
            }
        });
    }

    updatemovement() {
        const time = performance.now();
        const delta = (time - this.prevtime) / 1000;

        this.velocity.x -= this.velocity.x * 10.0 * delta;
        this.velocity.z -= this.velocity.z * 10.0 * delta;

        this.direction.z = Number(this.moveforward) - Number(this.movebackward);
        this.direction.x = Number(this.moveright) - Number(this.moveleft);
        this.direction.normalize();

        if (this.moveforward || this.movebackward) this.velocity.z -= this.direction.z * 20.0 * delta;
        if (this.moveleft || this.moveright) this.velocity.x -= this.direction.x * 20.0 * delta;

        this.controls.moveRight(-this.velocity.x * delta);
        this.controls.moveForward(-this.velocity.z * delta);

        this.prevtime = time;
    }

    updateanimations() {
        if (this.steamparticles) {
            this.steamparticles.children.forEach(particle => {
                if (particle.userData) {
                    particle.position.add(particle.userData.velocity);
                    particle.userData.life--;
                    
                    if (particle.userData.life <= 0 || particle.position.y > 3) {
                        particle.position.set(
                            (Math.random() - 0.5) * 0.3,
                            0.5,
                            0.3
                        );
                        particle.userData.life = 100;
                    }
                    
                    particle.material.opacity = (particle.userData.life / 100) * 0.4;
                }
            });
        }

        this.interactableobjects.forEach(obj => {
            if (obj.userData.glow) {
                obj.userData.glow.material.opacity = 0.1 + Math.sin(Date.now() * 0.003) * 0.05;
            }
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.controls.isLocked) {
            this.updatemovement();
        }

        this.updateanimations();
        this.renderer.render(this.scene, this.camera);
    }

    onwindowresize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    hideloadingscreen() {
        setTimeout(() => {
            document.getElementById('loading-screen').style.display = 'none';
        }, 1500);
    }
}

function rungitdemo(command) {
    const output = document.getElementById('git-output');
    const demos = {
        init: 'initialized empty git repository in /coffee-recipes/.git/',
        add: 'added espresso-recipe.txt to staging area ✓',
        commit: 'committed: "perfect espresso recipe v1.0" [abc123]'
    };
    output.textContent = demos[command] || 'command executed!';
}

function buildshopdemo(element) {
    const output = document.getElementById('frontend-output');
    const elements = {
        header: '<header>☕ welcome to coffee code café</header>',
        menu: '<div class="menu">espresso $3 | latte $4 | cappuccino $4.50</div>',
        order: '<button onclick="alert(\'order placed!\')">place order</button>'
    };
    output.innerHTML += elements[element] + '<br>';
}

function coffeeapi(action) {
    const output = document.getElementById('backend-output');
    const responses = {
        espresso: '{"status": "brewing", "drink": "espresso", "time": "30s"}',
        latte: '{"status": "brewing", "drink": "latte", "time": "45s"}',
        status: '{"water": "100%", "beans": "ready", "temperature": "optimal"}'
    };
    output.textContent = responses[action] || '{"error": "unknown command"}';
}

let coffeeshop;
document.addEventListener('DOMContentLoaded', () => {
    coffeeshop = new coffeeshop();
});
