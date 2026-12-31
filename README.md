# 350Z Sanctuary

An interactive 3D teardown of the Nissan 350Z (Z33, 2002–2009), in the browser: https://shockproductions.github.io/350z-sanctuary/

- About 270 parts with their place on the car, what they do and what to watch for
- VQ35DE, Rev-Up and VQ35HR engines, manual or automatic, standard or Brembo brakes, right- or left-hand drive
- Search by part name, everyday words or fault code
- Moving engine, gearbox, steering, suspension and brakes, with cutaway and exploded views
- Lessons, quizzes, a symptom finder, a service log and a buying checklist. What you enter stays in your own browser

Shapes and positions are simplified for learning. Do not measure from the model, and follow the service manual when you work on a car.

## Run it yourself

```
python -m http.server 8000
```

Then open http://localhost:8000. There is no build step. `node tools/check.mjs` and `node tools/check-search.mjs` test the parts and the search (Node 22 or newer).

## Credits

- Body model: [TOON Japan : Nissan 350Z](https://sketchfab.com/3d-models/toon-japan-nissan-350z-c59fd84ed93647689321a49e756a956e) by [LePoint_BAT](https://sketchfab.com/LePointBAT), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: rescaled, converted to glTF with new material names, and mirrored in the see-through view for right-hand drive.
- [three.js](https://threejs.org), MIT licence (`vendor/LICENSE`)
- All mechanical parts, code and text were made for this site

This is an unofficial fan project. It is not connected with or approved by Nissan. Names belong to their owners.
