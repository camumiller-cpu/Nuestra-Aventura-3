// BootScene.js
export default class BootScene extends Phaser.Scene {
    constructor() {
        super("Boot");
    }
    preload() {
        // Spritesheet del personaje principal
        this.load.spritesheet("nacho", "assets/nacho.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        // Imágenes de fondo y plataformas
        this.load.image("start", "assets/start.png");
        this.load.image("button", "assets/button.png");
        this.load.image("bg", "assets/bg.png");
        this.load.image("bg2", "assets/bg2.png");
        this.load.image("base", "assets/base.png");
        
        // Coleccionables y Sprites
        this.load.image("nugget", "assets/nugget.png");
        this.load.image("heart", "assets/heart.png");
        this.load.spritesheet("cam", "assets/cam.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("chicken", "assets/chicken.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("babyChicken", "assets/babychickens.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        this.load.spritesheet("cat", "assets/cat.png", {
            frameWidth: 128,
            frameHeight: 128
        });
        // --- Carga de Recursos Audiovisuales ---
        this.load.audio("bgMusic", "assets/bgMusic.mp3");
        this.load.audio("jumpSound", "assets/jump.mp3");
        this.load.audio("collectSound", "assets/collect.mp3");
        this.load.audio("hitSound", "assets/hit.mp3");
        this.load.audio("gameOverSound", "assets/gameOver.mp3");
        this.load.audio("winSound", "assets/win.mp3");
    
        // CORREGIDO: Ahora apuntan a start.mp4 y ending.mp4
        this.load.video("introVideo", "assets/start.mp4");
        this.load.video("finalVideo", "assets/ending.mp4");
        // ------------------------------------------------
    }
    create() {
        this.scene.start("Game");
    }
}