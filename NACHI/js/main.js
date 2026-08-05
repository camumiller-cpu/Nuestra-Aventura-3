import BootScene from "./BootScene.js";
import GameScene from "./GameScene.js";
const config = {
    type: Phaser.AUTO,
    parent: "game",
    width: window.innerWidth,
height: window.innerHeight,
    backgroundColor: "#a019197c",
    pixelArt: true,
    physics: {
        default: "arcade",
        arcade: {
            gravity: {
                y: 900
            },
            debug: false
        }
    },
    scene: [
        BootScene,
        GameScene
    ]
};
new Phaser.Game(config);