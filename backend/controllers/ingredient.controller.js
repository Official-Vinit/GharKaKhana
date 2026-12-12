import ingredients from "../data/ingredients.js";

function getIngredients(req,res){
    return res.json({ingredients})
}

export {getIngredients}
