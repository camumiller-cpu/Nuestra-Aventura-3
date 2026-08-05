// GameScene.js
export default class GameScene extends Phaser.Scene {
    constructor() {
        super("Game");
        this.gameState = "LEVEL_1";
        this.playerSpeed = 300;
        this.totalNuggets = 5;
        this.totalHearts = 5;
        this.nuggetScore = 0;
        this.heartScore = 0;
        this.player = null;
        this.cam = null;
        this.cat = null;
        this.chicken = null;
        this.chickenActive = false;
        this.chickenHealth = 1;
        this.nuggets = null;
        this.hearts = null;
        this.babyChickens = [];
        this.gameOver = false;
        this.stompingChicken = false;
        this.chickenJumpCooldown = false;
        this.catFollowing = false;
        this.catCompanion = false;
        this.catAttacking = false;
        this.catJumpCooldown = false;
        this.catJumping = false;
        this.babyChickenActive = false;
        this.babyChickenAttackCooldown = false;
        this.camWalking = false;
        this.finalStarted = false;
        this.scoreText = null;
        this.levelText = null;
    }
    resetGameData() {
        this.gameState = "LEVEL_1";
        this.nuggetScore = 0;
        this.heartScore = 0;
        this.gameOver = false;
        this.stompingChicken = false;
        this.chickenJumpCooldown = false;
        this.catFollowing = false;
        this.catCompanion = false;
        this.catAttacking = false;
        this.babyChickenAttackCooldown = false;
        this.camWalking = false;
        this.finalStarted = false;
        this.babyChickens = [];
        this.chicken = null;
        this.chickenHealth = 1;
        this.chickenActive = false;
    }
    create() {
        this.resetGameData();
        // --- AÑADIDO: Detener audios anteriores y reproducir música principal ---
        this.sound.stopAll();
        this.bgMusic = this.sound.add("bgMusic", { loop: true, volume: 0.4 });
        this.bgMusic.play();
        // ------------------------------------------------------------------------
        this.createBackground();
        this.createPlatforms();
        this.createPlayer();
        this.createCam();
        this.createCat();
        this.createAnimations();
        this.createControls();
        this.showStartScreen();
    }
    showStartScreen() {
        this.player.setVisible(false);
        this.platforms.children.iterate(platform => {
            platform.setVisible(false);
        });
        // --- CORRECCIÓN: Video de introducción ---
        this.introVid = this.add.video(this.scale.width / 2, this.scale.height / 2, "introVideo");
        // Poner false para que se reproduzca UNA sola vez y no en loop
        this.introVid.play(false); 
        this.introVid.setDepth(100); // Sigue tapando la pantalla
        this.introVid.setAlpha(1);
        // Le decimos a Phaser qué hacer cuando el video termine
        this.introVid.on('complete', () => {
            this.introVid.destroy(); // Destruye el video y revela el botón
        });
        // -----------------------------------------------
this.introVid.setAlpha(1); // 1 significa cero transparencia
        // -----------------------------------------------
        // Le asignamos depth(2) al overlay para oscurecer un poquito el video y que resalte el texto
        this.startOverlay = this.add.rectangle(
            this.scale.width / 2,
            this.scale.height / 2,
            this.scale.width,
            this.scale.height,
            0x000000,
            0.35
        ).setDepth(2);
        this.startText = this.add.text(
            this.scale.width / 2,
            220,
            "Nuestra Aventura ❤️",
            {
                fontFamily: "'Pixel'",
                fontSize: "52px",
                color: "#ffffff",
                stroke: "#000000",
                strokeThickness: 6
            }
        ).setOrigin(0.5).setDepth(3); // depth 3 para el texto
        const button = this.add.image(
            this.scale.width / 2,
            390,
            "button"
        )
        .setScale(0.45)
        .setOrigin(0.5)
        .setDepth(3) // depth 3 para el botón para que esté por encima de todo
        .setInteractive({ useHandCursor: true });
        button.on("pointerover", () => {
            button.setScale(0.50);
        });
        button.on("pointerout", () => {
            button.setScale(0.45);
        });
        this.tweens.add({
            targets: button,
            scale: 0.40,
            duration: 700,
            yoyo: true,
            repeat: -1
        });
        button.on("pointerdown", () => {
            this.sound.play("collectSound"); // AÑADIDO: Sonido al hacer clic
            this.tweens.add({
                targets: [button, this.startText, this.startOverlay, this.introVid], // AÑADIDO: Se desvanece el video de intro
                alpha: 0,
                duration: 400,
                onComplete: () => {
                    button.destroy();
                    this.startText.destroy();
                    this.startOverlay.destroy();
                    this.introVid.destroy(); // AÑADIDO: Se destruye el video de intro

                    this.player.setVisible(true);
                    this.platforms.children.iterate(platform => {
                        platform.setVisible(true);
                    });
                    this.bg.setTexture("bg");
                    this.createHUD();
                    this.startLevel1();
                }
            });
        });
    }
    createBackground() {
        this.bg = this.add.image(
            this.scale.width / 2,
            this.scale.height / 2,
            "start"
        );
        this.bg.setDisplaySize(this.scale.width, this.scale.height);
        this.bg.setDepth(-10);
    }
    createPlatforms() {
        this.platforms = this.physics.add.staticGroup();
        const graphics = this.make.graphics();
        graphics.fillStyle(0x000000, 0);
        graphics.fillRect(0, 0, this.scale.width, 100);
        graphics.generateTexture("ground", this.scale.width, 100);

        const ground = this.platforms.create(
            this.scale.width / 2,
            this.scale.height - 70,
            "ground"
        );
        ground.refreshBody();

        this.createPlatform(350, 560);
        this.createPlatform(700, 430);
        this.createPlatform(1050, 580);
    }
    createPlatform(x, y) {
        const platform = this.platforms.create(x, y, "base");
        platform.setScale(0.10);
        platform.refreshBody();
        platform.body.setSize(platform.displayWidth, 20);
        platform.body.setOffset(0, platform.displayHeight - 68);
    }
    createPlayer() {
        this.player = this.physics.add.sprite(100, 500, "nacho");
        this.player.setScale(2);
        this.player.body.setSize(60, 80);
        this.player.body.setOffset(34, 30);
        this.player.setGravityY(1000);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.platforms);
    }
    createCam() {
        this.cam = this.physics.add.sprite(0, 0, "cam");
        this.cam.setScale(2);
        this.cam.setVisible(false);
        this.cam.body.enable = false;
        this.cam.body.allowGravity = false;
    }
    createCat() {
        this.cat = this.physics.add.sprite(0, 0, "cat");
        this.cat.setScale(0.7);
        this.cat.setVisible(false);
        this.cat.body.enable = false;
        this.cat.body.allowGravity = true;
        this.cat.setGravityY(1000);
        this.cat.setCollideWorldBounds(true);
        this.physics.add.collider(this.cat, this.platforms);
    }
    createAnimations() {
        if (!this.anims.exists("idle")) {
            this.anims.create({
                key: "idle",
                frames: this.anims.generateFrameNumbers("nacho", { start: 0, end: 4 }),
                frameRate: 5,
                repeat: -1
            });
        }
        if (!this.anims.exists("walk")) {
            this.anims.create({
                key: "walk",
                frames: this.anims.generateFrameNumbers("nacho", { start: 5, end: 9 }),
                frameRate: 10,
                repeat: -1
            });
        }
        if (!this.anims.exists("hug")) {
            this.anims.create({
                key: "hug",
                frames: this.anims.generateFrameNumbers("nacho", { start: 10, end: 14 }),
                frameRate: 6,
                repeat: -1
            });
        }
        if (!this.anims.exists("camWalk")) {
            this.anims.create({
                key: "camWalk",
                frames: this.anims.generateFrameNumbers("cam", { start: 0, end: 4 }),
                frameRate: 6,
                repeat: -1
            });
        }
        if (!this.anims.exists("camRun")) {
            this.anims.create({
                key: "camRun",
                frames: this.anims.generateFrameNumbers("cam", { start: 5, end: 9 }),
                frameRate: 10,
                repeat: -1
            });
        }
        if (!this.anims.exists("camHug")) {
            this.anims.create({
                key: "camHug",
                frames: this.anims.generateFrameNumbers("cam", { start: 10, end: 14 }),
                frameRate: 6,
                repeat: -1
            });
        }
        if (!this.anims.exists("catSit")) {
            this.anims.create({
                key: "catSit",
                frames: this.anims.generateFrameNumbers("cat", { start: 0, end: 4 }),
                frameRate: 5,
                repeat: -1
            });
        }
        if (!this.anims.exists("catWalk")) {
            this.anims.create({
                key: "catWalk",
                frames: this.anims.generateFrameNumbers("cat", { start: 5, end: 9 }),
                frameRate: 10,
                repeat: -1
            });
        }
        if (!this.anims.exists("catAttack")) {
            this.anims.create({
                key: "catAttack",
                frames: this.anims.generateFrameNumbers("cat", { start: 10, end: 14 }),
                frameRate: 12,
                repeat: -1
            });
        }
        if (!this.anims.exists("chickenWalk")) {
            this.anims.create({
                key: "chickenWalk",
                frames: this.anims.generateFrameNumbers("chicken", { start: 0, end: 4 }),
                frameRate: 8,
                repeat: -1
            });
        }
        if (!this.anims.exists("chickenJump")) {
            this.anims.create({
                key: "chickenJump",
                frames: this.anims.generateFrameNumbers("chicken", { start: 5, end: 9 }),
                frameRate: 10,
                repeat: -1
            });
        }
        if (!this.anims.exists("chickenAttack")) {
            this.anims.create({
                key: "chickenAttack",
                frames: this.anims.generateFrameNumbers("chicken", { start: 10, end: 14 }),
                frameRate: 10,
                repeat: -1
            });
        }
        this.player.play("idle");
    }
    createHUD() {
        this.scoreText = this.add.text(30, 30, "🍗 Nuggets: 0 / 5", {
            fontFamily: "'Pixel'",
            fontSize: "24px",
            color: "#ffffff",
            stroke: "#000000",
            strokeThickness: 4
        });
    }
    createControls() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys("W,A,S,D");
    }
    startLevel1() {
        this.gameState = "LEVEL_1";
        this.createNuggets();
    }
    createNuggets() {
        this.nuggets = this.physics.add.staticGroup();
        const positions = [
            { x: 350, y: 520 },
            { x: 550, y: 580 },
            { x: 700, y: 390 },
            { x: 1050, y: 540 },
            { x: 1180, y: 580 }
        ];
        positions.forEach(pos => {
            const nugget = this.nuggets.create(pos.x, pos.y, "nugget");
            nugget.setScale(0.08);
            nugget.refreshBody();
        });
        this.physics.add.overlap(
            this.player,
            this.nuggets,
            this.collectNugget,
            null,
            this
        );
    }
    collectNugget(player, nugget) {
        if (!nugget.active) return;
        nugget.disableBody(true, true);
        
        this.sound.play("collectSound"); // AÑADIDO: Sonido recolectar nugget

        this.nuggetScore++;
        this.scoreText.setText(`🍗 Nuggets: ${this.nuggetScore} / ${this.totalNuggets}`);

        if (this.nuggetScore === this.totalNuggets) {
            this.startLevel2();
        }
    }
    update() {
        if (!this.player || this.gameOver || this.finalStarted) return;
        // Movimiento Jugador
        if (this.cursors.left.isDown || this.keys.A.isDown) {
            this.player.setVelocityX(-this.playerSpeed);
            this.player.setFlipX(true);
            this.player.play("walk", true);
        } else if (this.cursors.right.isDown || this.keys.D.isDown) {
            this.player.setVelocityX(this.playerSpeed);
            this.player.setFlipX(false);
            this.player.play("walk", true);
        } else {
            this.player.setVelocityX(0);
            if (this.player.body.onFloor()) {
                this.player.play("idle", true);
            }
        }
        // Salto Jugador
        if ((this.cursors.up.isDown || this.keys.W.isDown) && this.player.body.onFloor()) {
            this.player.setVelocityY(-900);
            this.sound.play("jumpSound"); // AÑADIDO: Sonido al saltar
        }
        // IA Pollo Jefe
        if (this.chickenActive && this.chicken && this.chicken.active) {
            let distance = this.player.x - this.chicken.x;
            if (Math.abs(distance) > 40) {
                this.chicken.setVelocityX(distance > 0 ? 120 : -120);
                this.chicken.setFlipX(distance < 0);
                this.chicken.play("chickenWalk", true);
            } else {
                this.chicken.setVelocityX(0);
            }
        }
        // IA Sofía: Entrada
        if (this.catFollowing) {
            let distance = this.player.x - this.cat.x;
            if (Math.abs(distance) > 40) {
                this.cat.setVelocityX(distance > 0 ? 150 : -150);
                this.cat.setFlipX(distance < 0);
                this.cat.play("catWalk", true);
            } else {
                this.cat.setVelocityX(0);
                this.cat.play("catSit", true);
                this.showPlatforms();
                this.catFollowing = false;
                this.catCompanion = true;
                this.scoreText.setText("❤️ Corazones: 0 / 5");
                this.createHearts();
            }
        }
        // IA Sofía: Compañera
        if (this.catCompanion && !this.catAttacking) {
            const targetX = this.player.x - 70;
            const distance = targetX - this.cat.x;
            if (Math.abs(distance) > 15) {
                this.cat.setVelocityX(Phaser.Math.Clamp(distance * 4, -260, 260));
                this.cat.setFlipX(this.cat.body.velocity.x < 0);
                this.cat.play("catWalk", true);
            } else {
                this.cat.setVelocityX(0);
                if (Math.abs(this.player.body.velocity.x) < 5 && this.player.body.onFloor()) {
                    this.cat.play("catSit", true);
                } else {
                    this.cat.play("catWalk", true);
                }
            }
        }
        // IA Sofía: Salto de plataformas
        if (this.cat.body.onFloor() && !this.catJumpCooldown && Math.abs(this.cat.body.velocity.x) > 10) {
            let plataformaAdelante = this.platforms.children.entries.some(platform => {
                if (platform === this.platforms.children.entries[0] || !platform.body.enable) return false;
                let distanciaX = platform.x - this.cat.x;
                let diferenciaAltura = this.cat.y - platform.y;
                let estaAdelante = (this.cat.body.velocity.x > 0 && distanciaX > 0 && distanciaX < 350) ||
                                  (this.cat.body.velocity.x < 0 && distanciaX < 0 && distanciaX > -350);
                let estaArriba = diferenciaAltura > 40 && diferenciaAltura < 350;
                return estaAdelante && estaArriba;
            });
            if (plataformaAdelante) {
                this.cat.setVelocityY(-1100);
                this.sound.play("jumpSound"); // AÑADIDO: Gato saltando
                this.catJumpCooldown = true;
                this.time.delayedCall(1200, () => {
                    this.catJumpCooldown = false;
                });
            }
        }
        // IA Sofía: Ataque a pollitos
        if (this.catAttacking) {
            let target = null;
            let minDistance = 9999;
            this.babyChickens.forEach(chick => {
                if (chick.active) {
                    let d = Phaser.Math.Distance.Between(this.cat.x, this.cat.y, chick.x, chick.y);
                    if (d < minDistance) {
                        minDistance = d;
                        target = chick;
                    }
                }
            });
            if (target) {
                let distance = target.x - this.cat.x;
                if (Math.abs(distance) > 40) {
                    this.cat.setVelocityX(Phaser.Math.Clamp(distance * 3, -220, 220));
                    this.cat.setFlipX(distance < 0);
                    this.cat.play("catWalk", true);
                } else {
                    this.cat.setVelocityX(0);
                    this.cat.play("catAttack", true);
                    if (!this.babyChickenAttackCooldown) {
                        this.babyChickenAttackCooldown = true;
                        this.sound.play("hitSound"); // AÑADIDO: Gato golpeando
                        this.tweens.add({
                            targets: this.cat,
                            scale: 0.85,
                            duration: 100,
                            yoyo: true,
                        });
                        this.time.delayedCall(200, () => {
                            if (target && target.active) {
                                target.destroy();
                            }
                            this.babyChickenAttackCooldown = false;
                        });
                    }
                }
            }
        }
        // IA Pollitos Enemigos
        if (this.babyChickens.length > 0) {
            this.babyChickens.forEach(chick => {
                if (!chick.active) return;
                let direction = this.player.x - chick.x;
                chick.setVelocityX(Phaser.Math.Clamp(direction, -80, 80));
                chick.setFlipX(direction < 0);
                chick.play("chickenWalk", true);
            });
        }
        // Verificación de Fin de Combate
        const aliveChickens = this.babyChickens.filter(chick => chick.active);
        if (aliveChickens.length === 0 && this.catAttacking && !this.finalStarted) {
            this.startFinalScene();
        }
    }
    startLevel2() {
        this.gameState = "LEVEL_2";
        if (this.nuggets) this.nuggets.clear(true, true);
        this.scoreText.setText("❤️ Corazones: 0 / 5");
        this.hidePlatforms();

        this.levelText = this.add.text(
            this.scale.width / 2,
            this.scale.height / 2,
            "NIVEL 2 ❤️",
            {
                fontFamily: "'Pixel'",
                fontSize: "48px",
                color: "#ffffff",
                stroke: "#000000",
                strokeThickness: 6
            }
        ).setOrigin(0.5);
        this.time.delayedCall(1500, () => {
            this.levelText.destroy();
            this.createLevel2();
        });
    }
    collectHeart(player, heart) {
        if (!heart.active) return;
        heart.disableBody(true, true);

        this.sound.play("collectSound"); // AÑADIDO: Sonido al recolectar corazón

        this.heartScore++;
        this.scoreText.setText(`❤️ Corazones: ${this.heartScore} / ${this.totalHearts}`);

        if (this.heartScore === this.totalHearts) {
            this.spawnChickenBoss();
        }
    }
    createLevel2() {
        this.spawnCat();
    }
    spawnCat() {
        this.cat.setPosition(-50, this.scale.height - 220);
        this.cat.setVisible(true);
        this.cat.body.enable = true;
        this.cat.setGravityY(1000);
        this.cat.play("catWalk");
        this.cat.setFlipX(false);
        this.catFollowing = true;
    }
    hidePlatforms() {
        this.platforms.children.iterate((platform, index) => {
            if (index === 0) return;
            platform.setVisible(false);
            platform.body.enable = false;
        });
    }
    showPlatforms() {
        this.platforms.children.iterate((platform, index) => {
            platform.setVisible(true);
            platform.body.enable = true;
            platform.refreshBody();
            if (index > 0) {
                platform.body.setSize(platform.displayWidth, 20);
                platform.body.setOffset(0, platform.displayHeight - 30);
            }
        });
    }
    createHearts() {
        this.hearts = this.physics.add.staticGroup();
        const positions = [
            { x: 300, y: 500 },
            { x: 550, y: 580 },
            { x: 700, y: 390 },
            { x: 950, y: 500 },
            { x: 1150, y: 580 }
        ];
        positions.forEach(pos => {
            const heart = this.hearts.create(pos.x, pos.y, "heart");
            heart.setScale(0.08);
            heart.refreshBody();
        });

        this.physics.add.overlap(
            this.player,
            this.hearts,
            this.collectHeart,
            null,
            this
        );
    }
    spawnChickenBoss() {
        this.chicken = this.physics.add.sprite(550, 300, "chicken");
        this.chicken.setScale(1.5);
        this.chicken.body.setSize(60, 80);
        this.chicken.body.setOffset(34, 40);
        this.chicken.setGravityY(1000);
        this.chicken.setCollideWorldBounds(true);
        this.physics.add.collider(this.chicken, this.platforms);
        this.chicken.play("chickenWalk");
        this.physics.add.collider(
            this.player,
            this.chicken,
            this.hitChicken,
            null,
            this
        );
        this.chicken.setVelocityX(80);
        this.chickenActive = true;
        this.chicken.setVelocityY(-400);
    }
    spawnBabyChickens() {
        const positions = [
            { x: 500, y: 500 },
            { x: 600, y: 500 },
            { x: 700, y: 500 },
            { x: 800, y: 500 },
            { x: 900, y: 500 }
        ];
        positions.forEach(pos => {
            let baby = this.physics.add.sprite(pos.x, pos.y, "babyChicken");
            baby.setScale(0.8);
            baby.setGravityY(1000);
            baby.setCollideWorldBounds(true);
            baby.play("chickenWalk");
            baby.babySpeed = Phaser.Math.Between(40, 80);
            this.physics.add.collider(baby, this.platforms);
            this.babyChickens.push(baby);
        });
    }
    hitChicken(player, chicken) {
        if (this.gameOver) return;
        
        const stomp = player.body.velocity.y >= 0 && player.y < chicken.y - 40;
        
        if (stomp) {
            player.setVelocityY(-700);
            
            this.sound.play("hitSound"); 

            this.chickenHealth--;
            if (this.chickenHealth <= 0) {
                // --- CORRECCIÓN AQUÍ ---
                // NO usar chicken.destroy() dentro de una colisión. 
                // Usamos disableBody para apagar sus físicas de forma segura.
                chicken.disableBody(true, true); 
                // -----------------------

                this.chickenActive = false;
                this.spawnBabyChickens();
                this.catCompanion = false;
                this.catAttacking = true;
                this.cat.setVelocityX(0);
                this.cat.play("catAttack", true);
            }
        } else {
            this.gameOver = true;

            this.bgMusic.stop(); 
            this.sound.play("gameOverSound"); 

            player.setTint(0xff0000);
            player.setVelocity(0, 0);
            this.add.text(
                this.scale.width / 2,
                this.scale.height / 2,
                "GAME OVER\nESPACIO PARA REINTENTAR",
                {
                    fontFamily: "Pixel",
                    fontSize: "40px",
                    color: "#ffffff",
                    align: "center",
                    stroke: "#000000",
                    strokeThickness: 6
                }
            ).setOrigin(0.5);
            
            this.input.keyboard.once("keydown-SPACE", () => {
                this.scene.restart();
            });
        }
    }
    startFinalScene() {
        this.finalStarted = true; //
        
        // Detenemos música normal y ponemos la de victoria
        this.bgMusic.stop(); //
        this.sound.play("winSound"); //[cite: 1]
        
        // BORRAMOS EL VIDEO DE AQUÍ. Ahora el fondo solo cambiará a bg2.
        this.bg.setTexture("bg2"); //[cite: 1]

        if (this.scoreText) this.scoreText.setVisible(false); //[cite: 1]
        if (this.cat) { //[cite: 1]
            this.cat.setVisible(false); //[cite: 1]
            this.cat.body.enable = false; //[cite: 1]
        }

        // Ocultar plataformas
        this.platforms.children.iterate(platform => { //[cite: 1]
            platform.setVisible(false); //[cite: 1]
        });

        // Nacho se ubica en el centro esperándola
        const targetPlayerX = this.scale.width / 2 + 30; //[cite: 1]
        this.player.setVelocityX(0); //[cite: 1]
        this.player.setX(targetPlayerX); //[cite: 1]
        this.player.setFlipX(true); //[cite: 1]
        this.player.play("idle", true); //[cite: 1]

        // Cam aparece desde la izquierda corriendo rápidamente
        this.cam.setPosition(-100, this.scale.height - 180); //[cite: 1]
        this.cam.setVisible(true); //[cite: 1]
        this.cam.body.enable = true; //[cite: 1]
        this.cam.setFlipX(false); //[cite: 1]
        this.cam.setVelocityX(280); //[cite: 1]
        this.cam.play("camRun", true); //[cite: 1]

        // Evento de colisión/encuentro
        let finalCheck = this.time.addEvent({ //[cite: 1]
            delay: 20, //[cite: 1]
            loop: true, //[cite: 1]
            callback: () => { //[cite: 1]
                // Cuando Cam se acerca a Nacho
                if (this.cam.x >= targetPlayerX - 40) { //[cite: 1]
                    this.cam.setVelocityX(0); //[cite: 1]
                    this.cam.setVisible(false); //[cite: 1]

                    // Ocurre el abrazo
                    this.player.play("hug", true); //[cite: 1]
                    finalCheck.remove(); //[cite: 1]

                    // --- NUEVO: ESPERAMOS 2 SEGUNDOS Y MOSTRAMOS EL VIDEO ---
                    this.time.delayedCall(2000, () => {
                        let finalVid = this.add.video(this.scale.width / 2, this.scale.height / 2, "finalVideo");
                        finalVid.play(true); // true para que repita en loop si quieres
                        
                        // Le damos una profundidad altísima para que tape a los sprites
                        finalVid.setDepth(100); 
                    });
                    // --------------------------------------------------------
                }
            }
        });
    }
}