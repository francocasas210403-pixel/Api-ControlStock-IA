1. ¿Qué decisiones tomaste vos y cuáles tomó Claude?

La principal decisiones que tome yo, fue desde elegir el proyecto, como y para que realizarlo, guiándome de la historia de usuario. Copilot sugirio siempre soluciones a errores de código, pero en resumen realmente Copilot, solo planteaba posibles soluciones esperando aprobación, ya sea en escribir funciones o dependencias para el correcto funcionamiento de la API. 


2. ¿Qué error o problema encontraste en lo que generó Claude y cómo lo detectaste?

El principal problema fue conectar back y front, ya que Claude no coloco los usuarios y password que brinda mongodb(Se detectó con mensajes de error en la página, usando este mensaje copilot logro fixearlo). Luego surgieron otros problemas como incompatibilidad de varibales, pero que el mismo copilit detecto y corrigió solicitando autorización. En la mayoría de los casos se detectó luego de probarlos, es decir no se avanzo más allá de lo agregado para evitar luego tener que buscar el error entre más código.

3. ¿Qué prompt funcionó mejor y por qué?

En una primera instancia había realizado los prompts a mano, casi sin definir la historia de usuario del todo, lo que dejo expuesto muchas ambiguedades, como por ejemplo olvidar algunos atributos claves de los endpoits. Una vez "testeado" decidí utilizar ahora si Gemini para crear un prompt más objetivo, prolijo y que evitara desentendidos o errores que puedan generar perdida de tokens o errores.


4. Si empezaras de nuevo, ¿qué harías distinto en la forma de organizarte?

Como dije anteriormente, el utilizar una IA para generar el prompt me parece la forma más eficiente, tanto en tiempo como errores de código. Sin embargo esto es más que nada orientado al back-end, personalmente estoy mucho más familiarizado al Front, asi que en otras oportunidades sin duda voy a intentar comenzar por el front. Primero diseñando toda la parte visual, campos, estructura, colores, etc. Utilizar eso como base y desde ahí amoldar el back-end a toda la parte visual. Llegue a esta conclusión porque si bien la página es funcional y cumple con los requerimientos me gustaria haber agregado en el prompt toda la parte estetica, aunque no me disgute la actual, si consideraria realizarla a medida del "cliente" o usuaria a la que sea destinada.