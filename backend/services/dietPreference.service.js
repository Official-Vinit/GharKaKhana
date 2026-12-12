const tagsByPreference = {
  vegetarian: ["veg"],
  eggetarian: ["veg", "egg"],
  "non-vegetarian": ["veg", "egg", "non-veg"],
};

function getVisibleDietTags(preference) {
  return tagsByPreference[preference] || [];
}

function getDietPriority(preference, dietTag) {
  const order =
    preference === "non-vegetarian"
      ? ["non-veg", "veg", "egg"]
      : getVisibleDietTags(preference);

  const priority = order.indexOf(dietTag);
  return priority === -1 ? order.length : priority;
}

export { getVisibleDietTags, getDietPriority };