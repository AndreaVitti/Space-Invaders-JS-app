
# Space-Invaders-Application

A web application recreating the famous retro arcade game Space Invaders.


## Deployment

To deploy this project first install [git](https://git-scm.com/) and [Docker](https://www.docker.com/), then run the command git clone inside a folder of your choosing:

```bash
git clone https://github.com/AndreaVitti/Space-Invaders-JS-app.git
```

Open the cloned repo and find the folder containing the file **compose.yaml**: there open your terminal and run the following command:

```bash
docker-compose up --build -d
```
This will build the container for the application the just paste this url in your browser: http://localhost:4204

## How to play
To play simply click the play button and try to get the highest score.  
To move the space ship press the **A** and **D**, to fire press the **W** key (there can only be 10 projectiles maximum on the screen, they will be reset if a they destroy a alien or they touch the back of the screen).  
The score is based on the number of destoyed alien and a timer, the game will end when an enemy reaches the spaceship, an enemy projectile hits it or all enemies are eliminated.

![Missing-image](screenshots/Space_Invaders_sceenshot.png)
## Technologies used
To create this project it has been used the Angular framework and to deploy it Docker.