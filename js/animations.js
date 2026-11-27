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