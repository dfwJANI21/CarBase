gsap.registerPlugin(ScrollTrigger);

// HERO EXIT ANIMATION
const heroTimeline = gsap.timeline({
    scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "+=100%",
        scrub: 1,
        pin: true,
        anticipatePin: 1
    }
});

// Porsche moves up, shrinks and rotates away
// Idle floating
gsap.to(".hero-car", {
    yPercent: -1.5,
    duration: 4,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
});

// Scroll transition
heroTimeline.to(".hero-car", {
    y: -180,
    
    rotation: -50,
    autoAlpha: 0,
    ease: "none"
}, 0);

// FLY travels left
heroTimeline.to(".build", {
    x: 0,
    y: -360,
    rotation: 0,
    filter: "blur(10px)",
    scale: 0.85,
    autoAlpha: 0,
    ease: "none"
}, 0);

// BUILD TO travels right
heroTimeline.to(".fly", {
    x: 0,
    y: -360,
    rotation: 0,
    filter: "blur(10px)",
    scale: 0.85,
    autoAlpha: 0,
    ease: "none"
}, 0);

// NEXT SECTION: CARD REVEAL
gsap.fromTo(".card-reveal",

    {
        y: 140,
        rotateX: 12,
        rotateZ: -4,
        scale: 0.88,
        autoAlpha: 0
    },

    {
        y: 0,
        rotateX: 0,
        rotateZ: 0,
        scale: 1,
        autoAlpha: 1,
        ease: "none",

        scrollTrigger: {
            trigger: ".story",
            start: "top 80%",
            end: "top 30%",
            scrub: 1
        }
    }
);

// Recalculate positions after loading
window.addEventListener("load", () => {
    ScrollTrigger.refresh();
});
// MODEL CARD ANIMATIONS

gsap.utils.toArray(".model-card").forEach((card, index) => {

    const surface = card.querySelector(".model-card__surface");


    // SCROLL REVEAL

    gsap.fromTo(card,

        {
            autoAlpha: 0,
            y: 80,
            x: index % 2 === 0 ? -35 : 35
        },

        {
            autoAlpha: 1,
            y: 0,
            x: 0,

            duration: 1.1,
            ease: "power3.out",

            scrollTrigger: {
                trigger: card,
                start: "top 85%",
                once: true
            }
        }
    );


    // SUBTLE CURSOR FOLLOW

    gsap.set(surface, {
        transformPerspective: 1000
    });

    const moveX = gsap.quickTo(surface, "x", {
        duration: 0.45,
        ease: "power3.out"
    });

    const moveY = gsap.quickTo(surface, "y", {
        duration: 0.45,
        ease: "power3.out"
    });

    const rotateX = gsap.quickTo(surface, "rotationX", {
        duration: 0.45,
        ease: "power3.out"
    });

    const rotateY = gsap.quickTo(surface, "rotationY", {
        duration: 0.45,
        ease: "power3.out"
    });


    // HOVER IN

    card.addEventListener("pointerenter", (event) => {

        if (event.pointerType !== "mouse") return;

        gsap.to(surface, {
            scale: 1.035,
            duration: 0.4,
            ease: "power3.out"
        });

    });


    // FOLLOW CURSOR

    card.addEventListener("pointermove", (event) => {

        if (event.pointerType !== "mouse") return;

        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        moveX(x * 12);
        moveY(y * 10);

        rotateY(x * 3);
        rotateX(-y * 3);

    });


    // HOVER OUT

    card.addEventListener("pointerleave", () => {

        moveX(0);
        moveY(0);

        rotateX(0);
        rotateY(0);

        gsap.to(surface, {
            scale: 1,
            duration: 0.5,
            ease: "power3.out"
        });

    });

});