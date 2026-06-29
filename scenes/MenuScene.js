class MenuScene extends Phaser.Scene {

    constructor() {
        super("MenuScene");
    }

    preload() {

        this.load.image(
            "menu",
            "assets/images/menu/menu.png"
        );

    }

    create() {

        const bg = this.add.image(180,320,"menu");

        bg.setDisplaySize(360,640);

    }

}