import ingredients from "../data/ingredients";

function getIngredients(req,res){
    return res.json({ingredients})
}

export {getIngredients}
