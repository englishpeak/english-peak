begin;

update public.english_peak_settings
set placement_information = 'Al confirmar tu inscripción, harás un examen de colocación aquí mismo en la plataforma. Así conoceremos tu nivel actual de inglés y podremos orientar tus clases desde el primer día.'
where id = 1
  and placement_information = 'Si ya tienes conocimientos del idioma, antes de comenzar recibirás el Evolve Placement Test para determinar en qué libro y unidad iniciar. Este examen evalúa listening, reading y language use.';

update public.english_peak_faqs
set answer = E'Para las clases de inglés general usamos Evolve de Cambridge University Press, un programa de seis libros que desarrolla las cuatro habilidades del idioma, con especial énfasis en la expresión oral.\n\nPara las clases de conversación y de preparación para exámenes, usamos materiales propios disponibles aquí en la plataforma. Tu profesor los complementará con actividades adaptadas a tu nivel y a tus objetivos.'
where question = '¿Qué libro o programa se utiliza?'
  and answer_kind = 'text'
  and answer = 'Utilizamos Evolve de Cambridge University Press, un programa de seis libros que desarrolla las cuatro habilidades del idioma, con especial énfasis en el speaking.';

commit;
